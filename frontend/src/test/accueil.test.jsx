import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { read } from '../services/http'
import Accueil from '../pages/Accueil'
import Navigation from '../components/Navigation'
import Prive from '../routes/Prive'

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../services/http', () => ({ read: vi.fn() }))

const objets = ['Clés', 'Chargeur', 'Calculatrice', 'Écouteurs'].map((nom, i) => ({
  id: i + 1, nom, lieu: 'Bibliothèque', type: i ? 'PERDU' : 'TROUVE',
}))
const logout = vi.fn()
beforeEach(() => {
  useAuth.mockReturnValue({ user: { nom: 'Amal B.' }, logout })
  read.mockResolvedValue(objets)
})
afterEach(() => vi.resetAllMocks())

function Adresse() {
  const { pathname, search, state } = useLocation()
  return <output>{pathname + search}{state?.retour}</output>
}

function ouvrir() {
  render(
    <MemoryRouter>
      <Navigation />
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/connexion" element={<Adresse />} />
        <Route element={<Prive />}>
          <Route path="*" element={<Adresse />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
  return userEvent.setup()
}

test('un visiteur conserve sa recherche après redirection sans charger les annonces privées', async () => {
  useAuth.mockReturnValue({ user: null })
  const user = ouvrir()
  expect(screen.queryByText('Dernières annonces')).not.toBeInTheDocument()
  expect(screen.queryByText('Statistiques')).not.toBeInTheDocument()
  await user.type(screen.getByRole('searchbox'), '  clés  & sac  {Enter}')
  expect(await screen.findByText('/connexion/annonces?q=cl%C3%A9s+%26+sac')).toBeVisible()
  expect(read).not.toHaveBeenCalled()
})

test('une recherche vide ouvre toutes les annonces', async () => {
  const user = ouvrir()
  await user.click(screen.getByRole('button', { name: 'Rechercher' }))
  expect(await screen.findByText('/annonces')).toBeVisible()
})

test('les trois premières annonces du serveur ouvrent leur fiche sans dépendre de la photo', async () => {
  const user = ouvrir()
  const region = within(screen.getByRole('region', { name: 'Dernières annonces' }))
  expect(await region.findByText('Calculatrice')).toBeVisible()
  expect(region.queryByText('Écouteurs')).not.toBeInTheDocument()
  expect(region.getByText('Tout voir')).toHaveAttribute('href', '/annonces')
  await user.click(region.getByText('Clés'))
  expect(screen.getByText('/annonces/1')).toBeVisible()
})

test('accueil vide après une panne, le bouton de reprise relance la lecture', async () => {
  read.mockRejectedValueOnce(new Error('Hors ligne')).mockResolvedValueOnce([])
  const user = ouvrir()
  await user.click(await screen.findByRole('button', { name: 'Réessayer' }))
  expect(await screen.findByText('Aucune annonce pour le moment.')).toBeVisible()
  expect(read).toHaveBeenCalledTimes(2)
})

test('Échap remet le focus sur Déclarer, le menu du compte donne accès à la déconnexion', async () => {
  const user = ouvrir()
  const barre = within(screen.getByRole('banner'))
  const declarer = barre.getByRole('button', { name: 'Déclarer' })
  await user.click(declarer)
  expect(barre.getByText('J’ai perdu')).toHaveAttribute('href', '/declarer/perdu')
  expect(barre.getByText('J’ai trouvé')).toHaveAttribute('href', '/declarer/trouve')
  await user.tab()
  await user.keyboard('{Escape}')
  expect(declarer).toHaveFocus()
  expect(declarer).toHaveAttribute('aria-expanded', 'false')
  await user.click(barre.getByRole('button', { name: 'Mon espace' }))
  expect(barre.getByText('Mes demandes')).toHaveAttribute('href', '/mon-espace?vue=demandes')
  await user.click(barre.getByRole('button', { name: 'Déconnexion' }))
  expect(logout).toHaveBeenCalledOnce()
})

test('le menu mobile se ferme au clic extérieur et permet une déclaration directe', async () => {
  const user = ouvrir()
  const menu = screen.getByRole('button', { name: 'Menu' })
  await user.click(menu)
  expect(menu).toHaveAttribute('aria-expanded', 'true')
  await user.click(screen.getByRole('searchbox'))
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  await user.click(menu)
  const nav = within(screen.getByRole('navigation', { name: 'Navigation mobile' }))
  await user.click(nav.getByText('J’ai trouvé'))
  expect(screen.getByText('/declarer/trouve')).toBeVisible()
  expect(menu).toHaveAttribute('aria-expanded', 'false')
})
