import { beforeEach, test, expect, vi } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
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
test('perte, les erreurs disparaissent après correction et la date future bloque la publication', async () => {
  const user = userEvent.setup()
  session(<ObjetPerdu />)
  await screen.findByText('Bibliothèque')
  await user.click(screen.getByText('Publier l’annonce'))
  expect(screen.getAllByText('Ce champ est obligatoire.')).toHaveLength(5)
  const jour = screen.getByLabelText('Date de perte')
  fireEvent.change(jour, { target: { value: '2099-01-01' } })
  await user.click(screen.getByText('Publier l’annonce'))
  expect(jour).toHaveAccessibleDescription(/date passée/)
  await user.type(screen.getByLabelText('Description'), 'Inox')
  expect(screen.getByText('4 / 1500')).toBeVisible()
  expect(screen.getByLabelText('Description')).toHaveAttribute('aria-invalid', 'false')
  expect(http.post).not.toHaveBeenCalled()
})
test('trouvaille, retirer la photo libère son aperçu et redonne le focus au champ', async () => {
  const user = userEvent.setup()
  session(<ObjetTrouve />)
  await screen.findByText('Bibliothèque')
  const champ = screen.getByLabelText(/Photo de l’objet/)
  expect(champ.accept).toBe('image/png,image/jpeg')
  const revoke = vi.fn()
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = () => 'blob:photo'
    static revokeObjectURL = revoke
  })
  try {
    await user.upload(champ, new File(['exemple'], 'casque.png', { type: 'image/png' }))
    expect(screen.getByText('casque.png')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Retirer le fichier' }))
    expect(champ.files).toHaveLength(0)
    expect(champ).toHaveFocus()
    expect(revoke).toHaveBeenCalledWith('blob:photo')
  } finally {
    vi.unstubAllGlobals()
  }
})
test('la réclamation conserve le texte et le PDF après une coupure puis envoie les champs privés', async () => {
  const user = userEvent.setup()
  http.post.mockRejectedValueOnce(new Error('Envoi non confirmé'))
  session(
    <>
      <Routes><Route path="/annonces/:id/reclamer" element={<Reclamation />} />
        <Route path="/mon-espace" element={<Adresse />} /></Routes>
    </>, '/annonces/12/reclamer',
  )
  expect(await screen.findByText('Gourde')).toBeVisible()
  const texte = screen.getByLabelText('Message à l’auteur')
  const signe = screen.getByLabelText('Signe distinctif privé')
  const depot = screen.getByLabelText(/Justificatif privé/)
  await user.type(texte, 'Bonjour')
  await user.type(signe, 'Étoile')
  expect(screen.getByText('7 / 800')).toBeVisible()
  expect(screen.getByText('6 / 1000')).toBeVisible()
  await user.upload(depot, new File(['exemple'], 'exemple.pdf', { type: 'application/pdf' }))
  await user.click(screen.getByText('Envoyer ma demande'))
  expect(await screen.findByRole('alert')).toHaveTextContent('Envoi non confirmé')
  expect(texte).toHaveValue('Bonjour')
  expect(signe).toHaveValue('Étoile')
  expect(depot.files[0].name).toBe('exemple.pdf')
  await user.click(screen.getByText('Envoyer ma demande'))
  const [path, body] = http.post.mock.calls[1]
  expect(path).toBe('/annonces/12/reclamations')
  expect(body.get('justification')).toBe('Étoile')
  expect(body.get('message')).toBe('Bonjour')
  expect(await screen.findByText('/mon-espace?vue=demandes')).toBeVisible()
})
test('un accès direct sans droit de réclamation ne présente aucun champ privé', async () => {
  read.mockResolvedValue({ ...fiche, peutReclamer: false })
  session(<Reclamation />)
  expect(await screen.findByText('Vous ne pouvez pas réclamer cet objet.')).toBeVisible()
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(screen.queryByLabelText(/Justificatif/)).toBeNull()
})
test('le clavier rejoint le bilan après recherche, application, changement de type et retrait', async () => {
  const user = userEvent.setup()
  session(<Annonces />)
  const bilan = () => screen.getByRole('heading', { level: 2 })
  await user.type(screen.getByRole('searchbox'), 'gourde{Enter}')
  expect(bilan()).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Filtres' }))
  await user.selectOptions(screen.getByLabelText('Lieu'), '3')
  await user.click(await screen.findByText('Voir 1 résultat'))
  expect(bilan()).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Trouvés' }))
  expect(bilan()).toHaveFocus()
  await user.click(screen.getByRole('button', { name: /Retirer Lieu/ }))
  expect(bilan()).toHaveFocus()
  await user.click(screen.getByText('Tout effacer'))
  expect(bilan()).toHaveFocus()
})
test('fermer les suggestions redonne le focus à la recherche sans rouvrir le panneau', async () => {
  const user = userEvent.setup()
  session(<Annonces />)
  const champ = screen.getByRole('searchbox')
  await user.click(champ)
  await user.click(screen.getByRole('button', { name: 'Fermer les suggestions' }))
  expect(champ).toHaveFocus()
  expect(screen.queryByText('Annonces récentes')).toBeNull()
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
  await user.click(screen.getByRole('button', { name: 'Filtres' }))
  await user.click(screen.getByRole('button', { name: 'Trouvés' }))
  await user.selectOptions(screen.getByLabelText('Lieu'), '3')
  await user.type(screen.getByRole('searchbox'), '  gourde    bleue {Enter}')
  expect(screen.getByText('/annonces?q=gourde+bleue&type=TROUVE&lieuId=3')).toBeVisible()
  await user.click(await screen.findByRole('link', { name: 'Voir les détails de Gourde' }))
  await user.click(await screen.findByText('Retour aux annonces'))
  await user.click(screen.getByRole('button', { name: 'Filtres' }))
  await waitFor(() => expect(screen.getByLabelText('Lieu')).toHaveValue('3'))
  expect(screen.getByRole('searchbox')).toHaveValue('gourde bleue')
  await user.click(screen.getByText('Réinitialiser'))
  expect(screen.getByRole('searchbox')).toHaveValue('')
  await user.click(await screen.findByText('Voir 1 résultat'))
  expect(screen.getByText('/annonces')).toBeVisible()
})
test('les suggestions reprennent le mot-clé, proposent trois fiches et gardent la destination', async () => {
  read.mockImplementation(async (path) => path === '/annonces?q=acier'
    ? [1, 2, 3, 4].map((n) => ({ ...fiche, id: 11 + n, nom: 'Gourde ' + n }))
    : references(path))
  const user = userEvent.setup()
  session(
    <Routes>
      <Route path="/annonces" element={<Annonces />} />
      <Route path="/annonces/:id" element={<DetailAnnonce />} />
    </Routes>,
  )
  await user.type(screen.getByRole('searchbox'), 'acier')
  expect(await screen.findByText('Gourde 3')).toBeVisible()
  expect(screen.queryByText('Gourde 4')).not.toBeInTheDocument()
  await user.click(screen.getByText('Gourde 1'))
  await user.click(await screen.findByText('Retour aux annonces'))
  expect(await screen.findByText('Gourde 4')).toBeVisible()
  expect(screen.getByRole('searchbox')).toHaveValue('acier')
})

test('une réponse tardive ne remplace pas les suggestions de la dernière saisie', async () => {
  let repondre
  read.mockImplementation(async (path) => {
    if (path === '/annonces?q=cle') return new Promise((resolve) => { repondre = resolve })
    if (path === '/annonces?q=livre') return [{ ...fiche, nom: 'Livre bleu' }]
    return references(path)
  })
  session(<Annonces />)
  const champ = screen.getByRole('searchbox')
  fireEvent.change(champ, { target: { value: 'cle' } })
  await waitFor(() => expect(repondre).toBeDefined())
  fireEvent.change(champ, { target: { value: 'livre' } })
  expect(await screen.findByText('Livre bleu')).toBeVisible()
  await act(async () => repondre([{ ...fiche, nom: 'Clés' }]))
  expect(screen.getByText('Livre bleu')).toBeVisible()
  expect(screen.queryByText('Clés')).not.toBeInTheDocument()
})

test('annuler les filtres au clavier préserve la recherche et rend le focus au bouton', async () => {
  const user = userEvent.setup()
  session(<Annonces />, '/annonces?q=acier&lieuId=3')
  const ouvrir = screen.getByRole('button', { name: 'Filtres' })
  await user.click(ouvrir)
  await user.click(screen.getByText('Réinitialiser'))
  await user.keyboard('{Escape}')
  expect(ouvrir).toHaveFocus()
  expect(screen.getByRole('searchbox')).toHaveValue('acier')
  expect(await screen.findByRole('button', { name: /Retirer Lieu.*Bibliothèque/ })).toBeVisible()
})

test('compter puis appliquer les critères, retirer une date et effacer tous les filtres', async () => {
  const user = userEvent.setup()
  session(<><Adresse /><Annonces /></>)
  await user.click(screen.getByRole('button', { name: 'Filtres' }))
  await user.selectOptions(screen.getByLabelText('Catégorie'), '2')
  await user.selectOptions(screen.getByLabelText('Statut'), 'DISPONIBLE')
  fireEvent.change(screen.getByLabelText('Date de l’événement'), { target: { value: '2025-04-24' } })
  const voir = await screen.findByText('Voir 1 résultat')
  expect(screen.getByText('/annonces')).toBeVisible()
  await user.click(voir)
  expect(screen.getByText('/annonces?categorieId=2&date=2025-04-24&statut=DISPONIBLE')).toBeVisible()
  await user.click(screen.getByRole('button', { name: /Retirer Date/ }))
  expect(screen.getByText('/annonces?categorieId=2&statut=DISPONIBLE')).toBeVisible()
  await user.click(screen.getByText('Tout effacer'))
  expect(screen.getByText('/annonces')).toBeVisible()
})

test('une recherche vide de résultats peut être effacée', async () => {
  read.mockImplementation(async (p) => p.includes('absent') ? [] : references(p))
  const user = userEvent.setup()
  session(<Annonces />, '/annonces?q=absent')
  expect(await screen.findByText(/Aucune annonce trouvée/)).toBeVisible()
  await user.click(screen.getByText('Tout effacer'))
  expect(await screen.findByText('Gourde')).toBeVisible()
})

test.each([
  [{ estAuteur: true }, 'Demandes reçues', '/demandes-recues'],
  [{ estAuteur: true, type: 'PERDU', statut: 'EN_RECHERCHE' }, 'Mes annonces', '/mon-espace'],
  [{ estAuteur: false }, 'Suivre ma demande', '/mon-espace?vue=demandes'],
])('la fiche respecte les droits du membre pour %j', async (champs, action, lien) => {
  read.mockImplementation(async (p) => p === '/campus' ? [] : { ...fiche, ...champs, peutReclamer: false })
  session(<DetailAnnonce />)
  expect(await screen.findByRole('link', { name: action })).toHaveAttribute('href', lien)
  expect(screen.queryByText('Réclamer cet objet')).not.toBeInTheDocument()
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
test('corriger un champ ou retirer sa pièce ne masque pas les autres erreurs du serveur', async () => {
  const user = userEvent.setup()
  read.mockResolvedValue(fiche)
  http.post.mockRejectedValue({
    message: 'Erreur de saisie', fields: { justification: 'Signe requis', preuve: 'PDF illisible' },
  })
  session(<Reclamation />)
  const champ = await screen.findByLabelText('Signe distinctif privé')
  const fichier = screen.getByLabelText(/Justificatif privé/)
  await user.upload(fichier, new File(['test'], 'test.pdf', { type: 'application/pdf' }))
  fireEvent.submit(champ.closest('form'))
  expect(await screen.findByText('PDF illisible')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Retirer le fichier' }))
  expect(fichier).toHaveAttribute('aria-invalid', 'false')
  expect(screen.getByText('Signe requis')).toBeVisible()
  await user.type(champ, 'Étoile')
  expect(champ).toHaveAttribute('aria-invalid', 'false')
  expect(screen.queryByRole('alert')).toBeNull()
})
test('Échap annule la remise et retrouve le bouton sans déclencher de confirmation', async () => {
  const user = userEvent.setup()
  const confirmer = vi.fn()
  render(<ConfirmationRemise confirmer={confirmer} />)
  await user.click(screen.getByText('Confirmer la remise'))
  expect(screen.getByText('Annuler')).toHaveFocus()
  await user.keyboard('{Escape}')
  expect(screen.getByText('Confirmer la remise')).toHaveFocus()
  expect(confirmer).not.toHaveBeenCalled()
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
  let stats = base
  read.mockImplementation(async (path) => path === '/statistiques' ? stats : references(path))
  session(<Statistiques />)
  expect(await screen.findByText('Non applicable')).toBeVisible()
  expect(screen.getByText('Aucune demande en attente')).toBeVisible()
  stats = { ...base, total: 4, trouves: 4, restitues: 2, taux: 50 }
  fireEvent.click(screen.getByText('Actualiser'))
  expect(await screen.findByText('50 %')).toBeVisible()
})
test('rendez-vous lu en heure de Casablanca', () => {
  expect(date(instant('2025-07-01T16:45'), true)).toContain('16:45')
})
