import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { AuthProvider, useAuth } from '../context/AuthContext'
import http, { forgetSession } from '../services/http'
import { useData } from '../services/outils'

const adapter = http.defaults.adapter
afterEach(() => {
  http.defaults.adapter = adapter
  forgetSession()
  vi.useRealTimers()
})

function Profile() {
  const { user, logout, expired } = useAuth()
  if (user === undefined) return 'Patientez'
  if (!user) return expired ? 'Expirée' : 'Anonyme'
  return <button onClick={logout}>{user.nom}</button>
}

function renderSession() {
  return render(<AuthProvider><Profile /></AuthProvider>)
}

function reply(config, data, headers = {}) {
  return { config, status: 200, headers, data }
}

function sync(action) {
  fireEvent(window, new StorageEvent('storage', { key: 'campusfind.session', newValue: action + ':test' }))
}

test('un ancien profil ne réapparaît pas après une déconnexion distante', async () => {
  let release
  http.defaults.adapter = async (config) => config.url === '/auth/csrf'
    ? reply(config, { connecte: true })
    : new Promise((resolve) => { release = () => resolve(reply(config, { id: 1, nom: 'A' })) })
  renderSession()
  await waitFor(() => expect(release).toBeDefined())
  sync('logout')
  await act(async () => release())
  expect(screen.getByText('Anonyme')).toBeVisible()
})

test('une connexion distante recharge le profil et le jeton de déconnexion', async () => {
  let id = 1
  let sent
  http.defaults.adapter = async (config) => {
    if (config.url === '/auth/csrf') return reply(config, { connecte: true, headerName: 'X-CSRF', token: 't' + id })
    if (config.url === '/auth/me') return reply(config, { id, nom: 'Compte ' + id })
    sent = config.headers.get('X-CSRF')
    return reply(config, null)
  }
  renderSession()
  await screen.findByText('Compte 1')
  id = 2
  sync('login')
  fireEvent.click(await screen.findByText('Compte 2'))
  await screen.findByText('Anonyme')
  expect(sent).toBe('t2')
})

test('une panne initiale permet une nouvelle tentative', async () => {
  http.defaults.adapter = async () => { throw new Error() }
  renderSession()
  await screen.findByRole('alert')
  http.defaults.adapter = async (config) => reply(config, { connecte: false })
  fireEvent.click(screen.getByText('Réessayer'))
  await screen.findByText('Anonyme')
})

test('un refus métier garde la session, un CSRF expiré bloque la commande sans la rejouer', async () => {
  let attempts = 0
  http.defaults.adapter = async (config) => {
    if (config.url === '/auth/csrf') return reply(config, { connecte: true, headerName: 'X-CSRF', token: 'test' })
    if (config.url === '/auth/me') return reply(config, { id: 1, nom: 'A' })
    const code = ++attempts === 1 ? 'INTERDIT' : 'CSRF'
    throw Object.assign(new Error(), { config, response: { status: 403, data: { code } } })
  }
  renderSession()
  await screen.findByText('A')
  await expect(http.get('/reclamations/1/preuve')).rejects.toThrow()
  expect(screen.getByText('A')).toBeVisible()
  await act(async () => {
    await expect(http.post('/auth/logout')).rejects.toThrow()
  })
  expect(screen.getByText('Expirée')).toBeVisible()
  expect(attempts).toBe(2)
})

test('le délai serveur déclenche un contrôle sans simuler une activité', async () => {
  vi.useFakeTimers()
  let live = true
  const requests = []
  http.defaults.adapter = async (config) => {
    requests.push(config)
    return config.url === '/auth/csrf'
      ? reply(config, { connecte: live }, { 'x-campus-reste-ms': '500' })
      : reply(config, { id: 1, nom: 'A' })
  }
  renderSession()
  await act(async () => vi.advanceTimersByTimeAsync(0))
  expect(screen.getByText('A')).toBeVisible()
  live = false
  await act(async () => vi.advanceTimersByTimeAsync(500))
  expect(screen.getByText('Expirée')).toBeVisible()
  expect(requests.every((r) => !r.headers.has('X-Campus-Activite'))).toBe(true)
})

function List() {
  return useData('/annonces', true).data ?? 'Chargement'
}

test('une réponse lente ne remplace pas la plus récente et un onglet masqué suspend le minuteur', async () => {
  vi.useFakeTimers()
  const replies = []
  http.defaults.adapter = (config) => new Promise((resolve) => {
    replies.push((data) => resolve(reply(config, data)))
  })
  render(<List />)
  await act(async () => vi.advanceTimersByTimeAsync(30000))
  await act(async () => replies[1]('Nouveau'))
  await act(async () => replies[0]('Ancien'))
  expect(screen.getByText('Nouveau')).toBeVisible()
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  await act(async () => vi.advanceTimersByTimeAsync(30000))
  expect(replies).toHaveLength(2)
})
