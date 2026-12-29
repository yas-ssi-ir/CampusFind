import { beforeEach, expect, test, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import InfosCampus from '../pages/InfosCampus'
import Statistiques from '../pages/Statistiques'
import { read } from '../services/http'

vi.mock('../services/http', () => ({ read: vi.fn() }))

const bilan = {
  total: 5, perdus: 2, trouves: 3, restitues: 1, enAttente: 1, taux: 33.3,
  categories: [{ nom: 'Accessoires', effectif: 5 }],
  lieux: [{ nom: 'Hall A', effectif: 5 }],
}
const sources = {
  '/statistiques': bilan,
  '/categories': [{ nom: 'Accessoires', id: 13 }],
  '/lieux': [{ nom: 'Hall A', id: 42 }],
  '/campus': [
    { id: 1, titre: 'Objet trouvé', consignes: 'Gardez un indice privé.', contactOfficiel: 'Non confirmé' },
    { id: 2, titre: 'Réclamation', consignes: 'Masquez les données inutiles.' },
    { id: 3, titre: 'Remise', consignes: 'Vérifiez le signe distinctif.' },
    { id: 7, titre: 'Autre consigne', consignes: 'Texte complémentaire', source: 'Campus', dateVerification: '2026-01-01' },
  ],
}
beforeEach(() => {
  read.mockReset().mockImplementation(async (path) => sources[path])
})
function ouvrir(page) {
  render(<MemoryRouter>{page}</MemoryRouter>)
  return userEvent.setup()
}

test('la FAQ publique suit le clavier et les liens des parcours', async () => {
  const user = ouvrir(<InfosCampus />)
  const premiere = screen.getByRole('button', { name: /J’ai perdu/ })
  expect(premiere).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText('Voir les annonces')).toHaveAttribute('href', '/annonces')
  const deuxieme = await screen.findByRole('button', { name: /Quels détails/ })
  deuxieme.focus()
  await user.keyboard('{Enter}')
  expect(premiere).toHaveAttribute('aria-expanded', 'false')
  expect(screen.getByText('Gardez un indice privé.')).toBeVisible()
  expect(screen.queryByText(/Non confirmé/)).toBeNull()
  await user.click(screen.getByRole('button', { name: /Comment réclamer/ }))
  expect(screen.getByText('Voir les objets trouvés')).toHaveAttribute('href', '/annonces?type=TROUVE')
  expect(screen.getByText('Gardez un indice privé.')).not.toBeVisible()
  await user.click(screen.getByRole('button', { name: /Où et quand/ }))
  expect(screen.getByText('Mes rendez-vous')).toHaveAttribute('href', '/restitutions')
  await user.click(screen.getByText('Autre consigne'))
  expect(screen.getByText('Campus · 2026-01-01')).toBeVisible()
  expect(read).toHaveBeenCalledOnce()
  expect(read).toHaveBeenCalledWith('/campus')
})

test('le campus conserve ses raccourcis et recharge les consignes après une panne', async () => {
  read.mockRejectedValueOnce(new Error('Indisponible'))
  const user = ouvrir(<InfosCampus />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Indisponible')
  expect(screen.getByText('J’ai perdu').closest('a')).toHaveAttribute('href', '/declarer/perdu')
  expect(screen.getByText('J’ai trouvé').closest('a')).toHaveAttribute('href', '/declarer/trouve')
  await user.click(screen.getByText('Réessayer'))
  expect(await screen.findByRole('button', { name: /Quels détails/ })).toBeVisible()
})

test('les indicateurs et les répartitions pointent sur les critères exacts de la liste', async () => {
  ouvrir(<Statistiques />)
  expect(await screen.findByText('33,3 %')).toBeVisible()
  expect(screen.getByText('1 demande en attente')).toBeVisible()
  for (const [nom, filtre] of [
    ['Annonces', ''], ['Objets perdus', '?type=PERDU'], ['Objets trouvés', '?type=TROUVE'],
    ['Objets restitués', '?statut=RESTITUE'], ['Hall A', '?lieuId=42'], ['Accessoires', '?categorieId=13'],
  ]) {
    expect(screen.getByText(nom).closest('a')).toHaveAttribute('href', '/annonces' + filtre)
  }
  expect(screen.getByRole('progressbar', { name: 'Hall A' })).toHaveAttribute('max', '5')
})

test('une liste indisponible ne masque pas les totaux et son lien revient après réessai', async () => {
  let erreur = true
  read.mockImplementation(async (path) => {
    if (path === '/lieux' && erreur) throw new Error('Lieux indisponibles')
    return sources[path]
  })
  const user = ouvrir(<Statistiques />)
  const erreurLieu = await screen.findByRole('alert')
  expect(screen.getByText('Hall A').closest('a')).toBeNull()
  expect(screen.getByText('33,3 %')).toBeVisible()
  erreur = false
  await user.click(within(erreurLieu).getByText('Réessayer'))
  expect(await screen.findByRole('link', { name: /Hall A/ })).toHaveAttribute('href', '/annonces?lieuId=42')
})

test('un rafraîchissement interrompu garde le dernier bilan sans annoncer une réussite', async () => {
  const user = ouvrir(<Statistiques />)
  expect(await screen.findByText('33,3 %')).toBeVisible()
  read.mockRejectedValueOnce(new Error('Connexion interrompue'))
  await user.click(screen.getByText('Actualiser'))
  expect(await screen.findByRole('alert')).toHaveTextContent('Connexion interrompue')
  expect(screen.queryByText(/À jour/)).toBeNull()
  expect(screen.getByText('33,3 %')).toBeVisible()
  await user.click(screen.getByText('Actualiser'))
  expect(await screen.findByText(/À jour/)).toBeVisible()
  expect(screen.queryByRole('alert')).toBeNull()
})
