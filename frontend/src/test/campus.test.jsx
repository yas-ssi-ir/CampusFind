import { beforeEach, test, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { read } from '../services/http'
import http from '../services/http'
import Annonces from '../pages/Annonces'
import DetailAnnonce from '../pages/DetailAnnonce'
import ObjetTrouve from '../pages/ObjetTrouve'
import ObjetPerdu from '../pages/ObjetPerdu'
import Statistiques from '../pages/Statistiques'
import ConfirmationRemise from '../components/ConfirmationRemise'
import Reclamation from '../pages/Reclamation'
import { instant, date } from '../services/outils'

vi.mock('../services/http', () => ({ read: vi.fn(), default: { post: vi.fn() } }))
const fiche = {
  id: 12,
  nom: 'Gourde',
  statut: 'DISPONIBLE',
  categorie: 'Accessoires',
  type: 'TROUVE',
  lieu: 'Bibliothèque',
  description: 'Objet en acier',
  dateEvenement: '2025-04-24',
  createdAt: '2025-04-25T15:00:00Z',
  peutReclamer: true,
}
const session = (element, url = '/annonces') =>
  render(<MemoryRouter initialEntries={[url]}>{element}</MemoryRouter>)
function Adresse() {
  const l = useLocation()
  return <output>{l.pathname + l.search}</output>
}
function references(path) {
  if (path === '/categories') return [{ id: 2, nom: 'Accessoires' }]
  if (path === '/lieux') return [{ id: 3, nom: 'Bibliothèque' }]
  if (path === '/annonces/12') return fiche
  if (path === '/campus') return []
  return [fiche]
}
beforeEach(() => {
  vi.resetAllMocks()
  read.mockImplementation(async (p) => references(p))
  http.post.mockResolvedValue({ data: { id: 12 } })
})
test.each([
  ['PERDU', ObjetPerdu],
  ['TROUVE', ObjetTrouve],
])('publication avec type imposé %s', async (type, Formulaire) => {
  const user = userEvent.setup()
  session(
    <>
      <Formulaire />
      <Adresse />
    </>,
  )
  await user.type(screen.getByLabelText('Nom de l’objet'), 'Gourde')
  await user.type(screen.getByLabelText('Description'), 'Inox')
  await user.selectOptions(screen.getByLabelText('Catégorie'), '2')
  await user.selectOptions(screen.getByLabelText(/Lieu de découverte|Dernier lieu connu/), '3')
  fireEvent.change(screen.getByLabelText(/Date de/), { target: { value: '2025-02-01' } })
  await user.click(screen.getByText('Publier l’annonce'))
  expect(http.post).toHaveBeenCalledOnce()
  const data = http.post.mock.calls[0][1]
  expect(data.get('type')).toBe(type)
  expect(data.get('categorieId')).toBe('2')
  expect(data.has('auteurId')).toBe(false)
  expect(await screen.findByText('/annonces/12')).toBeVisible()
})
test('recherche par Entrée, critères préservés au retour et remise à zéro', async () => {
  const user = userEvent.setup()
  session(
    <>
      <Adresse />
      <Routes>
        <Route path="/annonces" element={<Annonces />} />
        <Route path="/annonces/:id" element={<DetailAnnonce />} />
      </Routes>
    </>,
  )
  await user.selectOptions(screen.getByLabelText('Type'), 'TROUVE')
  await user.selectOptions(screen.getByLabelText('Lieu'), '3')
  await user.type(screen.getByRole('searchbox'), '  gourde    bleue {Enter}')
  expect(screen.getByText('/annonces?q=gourde+bleue&type=TROUVE&lieuId=3')).toBeVisible()
  await user.click(await screen.findByText('Voir les détails'))
  await user.click(await screen.findByText('Retour'))
  await waitFor(() => expect(screen.getByLabelText('Lieu')).toHaveValue('3'))
  expect(screen.getByRole('searchbox')).toHaveValue('gourde bleue')
  await user.click(screen.getByText('Réinitialiser'))
  expect(screen.getByRole('searchbox')).toHaveValue('')
  expect(screen.getByText('/annonces')).toBeVisible()
})
test('chargement et liste vide', async () => {
  read.mockResolvedValue([])
  session(<Annonces />)
  expect(screen.getByText('Chargement…')).toBeVisible()
  expect(await screen.findByText('Aucune annonce pour le moment.')).toBeVisible()
})
test('erreur réseau puis nouvelle tentative', async () => {
  read.mockImplementation(async (p) => {
    if (p.startsWith('/annonces')) throw new Error('Hors connexion')
    return references(p)
  })
  session(<Annonces />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Hors connexion')
  read.mockResolvedValue([fiche])
  fireEvent.click(screen.getByText('Réessayer'))
  expect(await screen.findByText('Gourde')).toBeVisible()
})
test.each([true, false])('action de réclamation autorisée %s', async (ok) => {
  read.mockImplementation(async (p) => (p === '/campus' ? [] : { ...fiche, peutReclamer: ok }))
  session(<DetailAnnonce />)
  await screen.findByText('Gourde')
  expect(!!screen.queryByText('Réclamer cet objet')).toBe(ok)
})
test('justification privée, erreur affectée au champ', async () => {
  read.mockResolvedValue(fiche)
  http.post.mockRejectedValue({ message: 'Erreur de saisie', fields: { justification: 'Signe requis' } })
  session(<Reclamation />)
  const champ = await screen.findByLabelText('Signe distinctif privé')
  fireEvent.submit(champ.closest('form'))
  expect(await screen.findByText('Signe requis')).toBeVisible()
  expect(champ).toHaveAttribute('aria-invalid', 'true')
})
test('confirmation explicite et annulation', () => {
  const submit = vi.fn()
  render(<ConfirmationRemise confirmer={submit} />)
  fireEvent.click(screen.getByText('Confirmer la remise'))
  fireEvent.click(screen.getByText('Annuler'))
  expect(submit).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText('Confirmer la remise'))
  fireEvent.click(screen.getByText('Oui, objet remis'))
  expect(submit).toHaveBeenCalledOnce()
})
test('statistiques actualisées et dénominateur nul', async () => {
  const base = {
    total: 0,
    perdus: 0,
    trouves: 0,
    restitues: 0,
    enAttente: 0,
    taux: null,
    categories: [],
    lieux: [],
  }
  read
    .mockResolvedValueOnce(base)
    .mockResolvedValue({ ...base, total: 4, trouves: 4, restitues: 2, taux: 50 })
  session(<Statistiques />)
  expect(await screen.findByText('Non applicable')).toBeVisible()
  fireEvent.click(screen.getByText('Actualiser'))
  expect(await screen.findByText('50 %')).toBeVisible()
})
test('rendez-vous lu en heure de Casablanca', () => {
  expect(date(instant('2025-07-01T16:45'), true)).toContain('16:45')
})
