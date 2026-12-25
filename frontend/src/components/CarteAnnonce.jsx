import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { MapPin, CalendarDays, ArrowUpRight, PackageOpen } from 'lucide-react'
import { date } from '../services/outils'
import { Etat } from './Ui'
export function Photo({ a }) {
  const [broken, set] = useState(false)
  return a.photo && !broken ? (
    <img className="photo" alt={a.nom} src={a.photo} onError={() => set(true)} />
  ) : (
    <div className="sansphoto">
      <PackageOpen size={50} strokeWidth={1.4} />
      Photo indisponible
    </div>
  )
}
export default function CarteAnnonce({ a }) {
  const { pathname, search } = useLocation()
  return (
    <article className="carte">
      <div className="visuel">
        <Photo a={a} />
        <Etat code={a.type} />
      </div>
      <div className="corps">
        <div className="ligne">
          <span className="cat">{a.categorie}</span>
          <Etat code={a.statut} />
        </div>
        <h3>{a.nom}</h3>
        <div className="meta">
          <span>
            <MapPin />
            {a.lieu}
          </span>
          <span>
            <CalendarDays />
            {date(a.dateEvenement)}
          </span>
        </div>
        <Link
          to={'/annonces/' + a.id}
          state={{ origine: pathname + search }}
          aria-label={'Voir les détails de ' + a.nom}
        >
          Voir les détails <ArrowUpRight size={18} />
        </Link>
      </div>
    </article>
  )
}
