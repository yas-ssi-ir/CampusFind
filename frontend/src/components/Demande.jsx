import { Link } from 'react-router-dom'
import { Download } from 'lucide-react'
import { Etat } from './Ui'
import { date } from '../services/outils'
export default function Demande({ r, recue = false, children }) {
  return (
    <article className="panel demande">
      <div className="ligne">
        <h3>{recue ? r.demandeur : <Link to={'/annonces/' + r.annonceId}>{r.objet}</Link>}</h3>
        <Etat code={r.statut} />
      </div>
      <small>Demande du {date(r.createdAt, true)}</small>
      <p className="description">{r.message}</p>
      <div className="secret">
        <strong>Signe distinctif privé</strong>
        <div>{r.justification}</div>
        {r.preuve && (
          <a href={r.preuve} download>
            <Download size={16} />
            Télécharger la preuve
          </a>
        )}
      </div>
      {r.statut === 'ACCEPTEE' && <Link to="/restitutions">Voir les rendez-vous →</Link>}
      {children}
    </article>
  )
}
