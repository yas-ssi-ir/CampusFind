import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Demande from '../components/Demande'
import { Data } from '../components/Ui'
import { AuthProvider, useAuth } from '../context/AuthContext'
import http, { forgetSession } from '../services/http'

const adapter = http.defaults.adapter
afterEach(() => {
  http.defaults.adapter = adapter
  forgetSession()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const demande = {
  id: 4, annonceId: 1, statut: 'EN_ATTENTE', preuve: '/api/reclamations/4/preuve',
  objet: 'Gourde', justification: 'Signe de test',
}

test.each([
  [403, 'Vous ne pouvez pas consulter cette preuve.'],
  [404, 'Cette preuve est introuvable.'],
  [200, 'La preuve reçue est vide ou illisible.'],
])('preuve indisponible (%i), aucun fichier parasite', async (status, message) => {
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  http.defaults.adapter = async (config) => {
    const response = { status, data: new Blob(['erreur'], { type: 'text/html' }), config }
    if (status !== 200) throw Object.assign(new Error(), { config, response })
    return response
  }
  render(<MemoryRouter><Demande r={demande} /></MemoryRouter>)
  fireEvent.click(screen.getByText('Télécharger la preuve'))
  expect(await screen.findByRole('alert')).toHaveTextContent(message)
  expect(click).not.toHaveBeenCalled()
  expect(screen.getByRole('button')).toBeEnabled()
})

test('le double clic sur une preuve ne déclenche qu’un téléchargement', async () => {
  vi.useFakeTimers()
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  const create = vi.fn(() => 'blob:test')
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = create
    static revokeObjectURL = vi.fn()
  })
  const get = vi.spyOn(http, 'get').mockResolvedValue({ data: new Blob(['image'], { type: 'image/png' }) })
  render(<MemoryRouter><Demande r={demande} /></MemoryRouter>)
  const button = screen.getByRole('button')
  await act(async () => {
    button.click()
    button.click()
  })
  expect(get).toHaveBeenCalledOnce()
  expect(click).toHaveBeenCalledOnce()
  expect(create).toHaveBeenCalledOnce()
  vi.advanceTimersByTime(1000)
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test')
})

function Form() {
  const { user } = useAuth()
  return user ? <input aria-label="Brouillon" /> : null
}

test('un brouillon est masqué hors ligne et effacé si le compte a changé', async () => {
  let id = 1
  http.defaults.adapter = async (config) => {
    if (!id) throw new Error()
    const data = config.url === '/auth/csrf' ? { connecte: true } : { id }
    return { config, status: 200, headers: {}, data }
  }
  render(<AuthProvider><Form /></AuthProvider>)
  const draft = await screen.findByLabelText('Brouillon')
  fireEvent.change(draft, { target: { value: 'Détail privé' } })
  id = null
  fireEvent.focus(window)
  await screen.findByRole('alert')
  expect(draft).not.toBeVisible()
  id = 2
  await act(async () => window.dispatchEvent(new Event('online')))
  expect(screen.getByLabelText('Brouillon')).toHaveValue('')
})

test('une alerte de rafraîchissement ne remonte pas le formulaire', () => {
  const form = (error) => (
    <Data source={{ data: [], error, reload: vi.fn() }}>
      {() => <input aria-label="Lieu" />}
    </Data>
  )
  const { rerender } = render(form())
  fireEvent.change(screen.getByLabelText('Lieu'), { target: { value: 'Hall A' } })
  rerender(form(new Error('Connexion perdue')))
  expect(screen.getByRole('alert')).toBeVisible()
  rerender(form())
  expect(screen.getByLabelText('Lieu')).toHaveValue('Hall A')
})
