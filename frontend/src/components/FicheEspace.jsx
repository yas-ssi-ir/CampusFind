import { Link, useLocation } from 'react-router-dom'
import {
  CalendarCheck, CalendarClock, Check, CheckCheck, ChevronRight, CircleCheck, Clock3,
  LockKeyhole, MapPin, Search, X,
} from 'lucide-react'
import { statuts, Etat } from './Ui'
import Photo from './Photo'
import { zone } from '../services/outils'

const icones = {
  DISPONIBLE: CircleCheck, RESTITUE: CheckCheck, EN_RECHERCHE: Search, RESERVE: LockKeyhole,
  EN_ATTENTE: Clock3, ACCEPTEE: Check, REFUSEE: X,
  A_PLANIFIER: CalendarClock, PLANIFIEE: CalendarCheck, TERMINEE: CheckCheck,
}
const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: zone })

export function Statut({ code }) {
  const Icon = icones[code] || Clock3
  return <span className={'statut ' + code}><Icon aria-hidden="true" />{statuts[code]}</span>
}

export function Miniature({ annonce }) {
  return (
    <span className="miniature" aria-hidden="true">
      <Photo key={annonce.photo} a={annonce} compacte />
    </span>
  )
}

export function LienAnnonce({ id, children, className }) {
  const { pathname, search } = useLocation()
  return (
    <Link to={'/annonces/' + id} state={{ origine: pathname + search }} className={className}>
      {children}
    </Link>
  )
}

export default function FicheEspace({ annonce, statut, date, detail, depliable = false }) {
  const ligne = (
    <>
      <Miniature annonce={annonce} />
      <span className="resume-objet">
        <Etat code={annonce.type} />
        <strong>{annonce.nom}</strong>
        <span className="lieu">
          {annonce.lieu && <><MapPin aria-hidden="true" />{annonce.lieu}</>}
          {date && <time dateTime={date}>{annonce.lieu && '· '}{jour.format(new Date(date))}</time>}
        </span>
      </span>
      <span className="suivi-objet">
        <Statut code={statut || annonce.statut} />
        {detail && <span>{detail}</span>}
      </span>
      <ChevronRight aria-hidden="true" />
    </>
  )
  return depliable
    ? <summary className="fiche-espace">{ligne}</summary>
    : <LienAnnonce id={annonce.id} className="fiche-espace">{ligne}</LienAnnonce>
}
