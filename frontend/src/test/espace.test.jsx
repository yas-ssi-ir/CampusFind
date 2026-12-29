import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import http, { read } from '../services/http'
import Connexion from '../pages/Connexion'
import Espace from '../components/Espace'
import MonEspace from '../pages/MonEspace'
import DemandesRecues from '../pages/DemandesRecues'

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../services/http', () => ({ default: { patch: vi.fn(), get: vi.fn() }, read: vi.fn() }))

const objet = { id: 1, type: 'TROUVE', nom: 'Clés', lieu: 'Hall A', statut: 'DISPONIBLE' }
const demande = {
  id: 8, annonceId: 1, objet: objet.nom, statut: 'EN_ATTENTE', demandeur: 'Lina',
  createdAt: '2026-12-15T12:30:00Z', preuve: '/api/reclamations/8/preuve',
}
let sources
beforeEach(() => {
  useAuth.mockReturnValue({ user: { nom: 'Amal B.' } })
  sources = {
    '/me/annonces': [objet], '/annonces': [objet], '/me/reclamations': [demande],
    '/reclamations/recues': [], '/restitutions': [],
  }
  read.mockImplementation(async (path) => sources[path])
})
afterEach(() => vi.resetAllMocks())

function Adresse() {
  const { pathname, search } = useLocation()
  return <output>{pathname + search}</output>
}

function ouvrir(entree = '/mon-espace') {
  render(
    <MemoryRouter initialEntries={[entree]}>
      <Routes>
        <Route path="/connexion" element={<Connexion />} />
        <Route element={<Espace />}>
          <Route path="/mon-espace" element={<MonEspace />} />
          <Route path="/demandes-recues" element={<DemandesRecues />} />
        </Route>
        <Route path="*" element={<Adresse />} />
      </Routes>
    </MemoryRouter>,
  )
  return userEvent.setup()
}

test('la connexion directe ouvre les annonces personnelles du membre', async () => {
  ouvrir('/connexion')
  expect(await screen.findByText('Bonjour, Amal !')).toBeVisible()
  expect(await screen.findByRole('link', { name: /Clés/ })).toHaveAttribute('href', '/annonces/1')
})

test('la page demandée et ses filtres restent prioritaires après connexion', async () => {
  ouvrir({ pathname: '/connexion', state: { retour: '/annonces?q=livre&lieuId=2' } })
  expect(await screen.findByText('/annonces?q=livre&lieuId=2')).toBeVisible()
  expect(read).not.toHaveBeenCalled()
})

test('les champs sont vides et le mot de passe est de nouveau masqué si la connexion échoue', async () => {
  const login = vi.fn().mockRejectedValue(new Error('Connexion impossible'))
  useAuth.mockReturnValue({ user: null, login, expired: true })
  const user = ouvrir('/connexion')
  expect(screen.getByRole('status')).toHaveTextContent('session a expiré')
  const email = screen.getByLabelText('Adresse e-mail')
  const champ = screen.getByLabelText('Mot de passe')
  expect(email).toHaveValue('')
  expect(champ).toHaveValue('')
  await user.type(email, 'personne@example.test')
  await user.type(champ, 'x')
  await user.click(screen.getByRole('button', { name: 'Afficher le mot de passe' }))
  expect(champ).toHaveAttribute('type', 'text')
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Connexion impossible')
  expect(champ).toHaveAttribute('type', 'password')
  expect(login).toHaveBeenCalledTimes(1)
})

test('seules les demandes en attente sont comptées et annuler le refus ne décide rien', async () => {
  sources['/reclamations/recues'] = [demande, { ...demande, id: 9, statut: 'REFUSEE' }]
  const user = ouvrir()
  const raccourci = await screen.findByText('1 demande à examiner')
  expect(screen.getByText('1 demande')).toBeVisible()
  await user.click(raccourci)
  const refuser = await screen.findByRole('button', { name: 'Refuser' })
  await user.click(refuser)
  await user.keyboard('{Escape}')
  expect(refuser).toHaveFocus()
  expect(http.patch).not.toHaveBeenCalled()
  await user.click(refuser)
  await user.click(screen.getByRole('button', { name: 'Confirmer le refus' }))
  expect(http.patch).toHaveBeenCalledWith('/reclamations/8/decision', { decision: 'REFUSER' })
  expect(await screen.findByText('Demande refusée.')).toBeVisible()
})

test('le sélecteur mobile ouvre les demandes sans téléchargement automatique du justificatif', async () => {
  const user = ouvrir()
  await user.selectOptions(screen.getByLabelText('Rubrique de mon espace'), 'Mes demandes')
  const titre = await screen.findByText('En attente')
  expect(screen.getByText('Télécharger la preuve')).not.toBeVisible()
  await user.click(titre)
  expect(screen.getByText('Télécharger la preuve')).toBeVisible()
  expect(http.get).not.toHaveBeenCalled()
})

test('le raccourci propose une remise à planifier quand aucune demande ne reste à traiter', async () => {
  sources['/restitutions'] = [{ annonceId: 1, statut: 'A_PLANIFIER', estAuteur: true }]
  ouvrir()
  expect(await screen.findByRole('link', { name: /Planifier la remise/ })).toHaveAttribute('href', '/restitutions')
})

test('l’historique affiche uniquement les objets rendus et la date de remise', async () => {
  sources['/me/annonces'].push({ ...objet, id: 2, nom: 'Sac', statut: 'RESTITUE' })
  sources['/restitutions'] = [{ annonceId: 2, statut: 'TERMINEE', dateEffective: '2026-12-17T10:00:00Z' }]
  ouvrir('/mon-espace?vue=historique')
  expect(await screen.findByText('Sac')).toBeVisible()
  expect(screen.queryByText('Clés')).not.toBeInTheDocument()
  expect(screen.getByText(/17 déc/)).toHaveAttribute('datetime', '2026-12-17T10:00:00Z')
})
