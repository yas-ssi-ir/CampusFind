import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight, CalendarDays, ChevronDown, GraduationCap, History, Inbox, Layers, Send,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../services/outils'
import cles from '../assets/cles.png'

const onglets = [
  ['/mon-espace', 'Mes annonces', Layers],
  ['/mon-espace?vue=demandes', 'Mes demandes', Send],
  ['/demandes-recues', 'Demandes reçues', Inbox],
  ['/restitutions', 'Rendez-vous', CalendarDays],
  ['/mon-espace?vue=historique', 'Historique', History],
]

function useOnglet() {
  const { pathname, search } = useLocation()
  const vue = new URLSearchParams(search).get('vue')
  return onglets.find(([url]) => url === pathname + '?vue=' + vue) || onglets.find(([url]) => url === pathname)
}

export function LiensEspace() {
  const actif = useOnglet()
  return onglets.map(([url, titre, Icon]) => (
    <Link aria-current={actif?.[0] === url ? 'page' : undefined} key={url} to={url}>
      <Icon aria-hidden="true" />{titre}
    </Link>
  ))
}

function Rubriques() {
  const navigate = useNavigate()
  const [actif, , Icon] = useOnglet() || onglets[0]
  return (
    <>
      <nav aria-label="Mon espace" className="rubriques"><LiensEspace /></nav>
      <div className="choix-rubrique">
        <Icon aria-hidden="true" />
        <select aria-label="Rubrique de mon espace" value={actif} onChange={(e) => navigate(e.target.value)}>
          {onglets.map(([url, titre]) => <option value={url} key={url}>{titre}</option>)}
        </select>
        <ChevronDown aria-hidden="true" />
      </div>
    </>
  )
}

function Raccourci({ attentes, recues, remises }) {
  const { pathname, search } = useLocation()
  const aPrevoir = remises.data?.some((r) => r.estAuteur && r.statut === 'A_PLANIFIER')
  const prevue = remises.data?.some((r) => r.statut !== 'TERMINEE')
  let titre = 'Tout est à jour'
  let action = 'Voir l’historique'
  let url = '/mon-espace?vue=historique'
  if (attentes || !recues.data || recues.error) {
    titre = attentes ? attentes + ' demande' + (attentes > 1 ? 's' : '') + ' à examiner' : 'Demandes reçues'
    action = 'Voir les demandes'
    url = '/demandes-recues'
  } else if (prevue || !remises.data || remises.error) {
    titre = aPrevoir ? 'Remise à planifier' : 'Mes rendez-vous'
    action = aPrevoir ? 'Planifier la remise' : 'Voir les rendez-vous'
    url = '/restitutions'
  }
  const contenu = (
    <>
      <strong>{titre}</strong>
      <span>{action} <ArrowUpRight aria-hidden="true" /></span>
      <img alt="" width="211" height="190" src={cles} />
    </>
  )
  return pathname + search === url
    ? <a className="raccourci" href="#liste-espace">{contenu}</a>
    : <Link className="raccourci" to={url}>{contenu}</Link>
}

export default function Espace() {
  const { user } = useAuth()
  const recues = useData('/reclamations/recues', true)
  const remises = useData('/restitutions', true)
  const enAttente = (recues.data || []).filter((r) => r.statut === 'EN_ATTENTE')
  const compteurs = new Map()
  for (const r of enAttente) compteurs.set(r.annonceId, (compteurs.get(r.annonceId) || 0) + 1)

  return (
    <div className="cadre-site">
      <div className="espace">
        <div className="bienvenue">
          <div>
            <div className="ecole"><GraduationCap aria-hidden="true" />Mon espace</div>
            <h1>Bonjour, {user.nom.trim().split(' ')[0]} !</h1>
          </div>
          <Raccourci attentes={enAttente.length} recues={recues} remises={remises} />
        </div>
        <Rubriques />
        <div className="liste-espace" id="liste-espace" tabIndex={-1}>
          <Outlet context={{ recues, remises, compteurs }} />
        </div>
      </div>
    </div>
  )
}
