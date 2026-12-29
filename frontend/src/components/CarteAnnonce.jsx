import { Link } from 'react-router-dom'
import { MapPin, ArrowUpRight } from 'lucide-react'
import { zone } from '../services/outils'
import { Etat } from './Ui'
import { Miniature, Statut } from './FicheEspace'

const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: zone })

export default function CarteAnnonce({ a, origine, suggestion = false }) {
  return (
    <Link
      to={'/annonces/' + a.id}
      state={{ origine }}
      className={suggestion ? 'suggestion' : 'carte'}
      aria-label={'Voir les détails de ' + a.nom}
    >
      <Miniature annonce={a} />
      <div className="resume-objet">
        {!suggestion && <Etat code={a.type} />}
        <h3>{a.nom}</h3>
        <div className="lieu">
          {!suggestion && <MapPin aria-hidden="true" />}
          <span>{a.lieu}</span>
          <time dateTime={a.dateEvenement}>· {jour.format(new Date(a.dateEvenement))}</time>
        </div>
        {!suggestion && (
          <div className="suivi-carte">
            <Statut code={a.statut} />
            <ArrowUpRight aria-hidden="true" />
          </div>
        )}
      </div>
      {suggestion && <><Etat code={a.type} /><ArrowUpRight aria-hidden="true" /></>}
    </Link>
  )
}
