import { Link, useLocation, useParams } from 'react-router-dom'
import { MapPin, CalendarDays, HandHeart } from 'lucide-react'
import { Notice, Data, Retour, Etat } from '../components/Ui'
import { Photo } from '../components/CarteAnnonce'
import { useData, date } from '../services/outils'
import Consignes from '../components/Consignes'
export default function DetailAnnonce() {
  const { id } = useParams()
  const { state } = useLocation()
  const source = useData('/annonces/' + id, true)
  return (
    <>
      <Retour to={state?.origine || '/annonces'}>Retour</Retour>
      <Notice ok={state?.ok} />
      <Data source={source}>
        {(a) => (
          <section className="detail panel">
            <div className="visuel">
              <Photo a={a} />
            </div>
            <div>
              <div className="actions">
                <Etat code={a.type} />
                <Etat code={a.statut} />
              </div>
              <h1>{a.nom}</h1>
              <span className="cat">
                {a.categorie} · Annonce n° {a.id}
              </span>
              <p className="description">{a.description}</p>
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
              <small>Publié le {date(a.createdAt, true)}</small>
              {a.peutReclamer ? (
                <Link className="btn primary" to={'/annonces/' + a.id + '/reclamer'}>
                  <HandHeart />
                  Réclamer cet objet
                </Link>
              ) : a.estAuteur ? (
                <Link className="btn blanc" to={a.type === 'PERDU' ? '/mon-espace' : '/demandes-recues'}>
                  {a.type === 'PERDU' ? 'Mes annonces' : 'Demandes reçues'}
                </Link>
              ) : a.statut === 'DISPONIBLE' ? (
                <Link to="/mon-espace?vue=demandes">Suivre ma demande</Link>
              ) : null}
            </div>
          </section>
        )}
      </Data>
      <section>
        <h2>À savoir</h2>
        <Consignes />
      </section>
    </>
  )
}
