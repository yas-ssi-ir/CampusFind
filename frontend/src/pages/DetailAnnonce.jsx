import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, MapPin, CalendarDays, HandHeart, LockKeyhole, MessageCircle, Handshake } from 'lucide-react'
import { Notice, Data, Retour, Etat } from '../components/Ui'
import Photo from '../components/Photo'
import { Statut } from '../components/FicheEspace'
import { useData, date } from '../services/outils'
import Consignes from '../components/Consignes'

function Action({ a, origine }) {
  if (a.peutReclamer) return (
    <Link className="bouton-bleu" to={'/annonces/' + a.id + '/reclamer'} state={{ origine }}>
      <HandHeart aria-hidden="true" />Réclamer cet objet
    </Link>
  )
  if (a.estAuteur) return (
    <Link to={a.type === 'PERDU' ? '/mon-espace' : '/demandes-recues'}>
      {a.type === 'PERDU' ? 'Mes annonces' : 'Demandes reçues'} <ArrowRight aria-hidden="true" />
    </Link>
  )
  if (a.statut === 'DISPONIBLE') return (
    <Link to="/mon-espace?vue=demandes">Suivre ma demande <ArrowRight aria-hidden="true" /></Link>
  )
  return null
}

export default function DetailAnnonce() {
  const { id } = useParams()
  const { state } = useLocation()
  const source = useData('/annonces/' + id, true)
  const origine = state?.origine || '/annonces'
  const retour = origine === '/' ? 'Retour à l’accueil' : origine.startsWith('/annonces') ? 'Retour aux annonces' : 'Retour à mon espace'
  return (
    <div className="cadre-site">
      <div className="fiche-annonce">
        <Retour to={origine}>{retour}</Retour>
        <Notice ok={state?.ok} />
        <Data source={source}>
          {(a) => (
            <section className="detail">
              <div className="visuel"><Photo key={a.photo} a={a} /></div>
              <div className="description-annonce">
                <div className="actions"><Etat code={a.type} /><Statut code={a.statut} /></div>
                <h1>{a.nom}</h1>
                <small>{a.categorie} · Annonce n° {a.id}</small>
                <div className="faits">
                  <span><MapPin aria-hidden="true" />{a.lieu}</span>
                  <span><CalendarDays aria-hidden="true" />{date(a.dateEvenement)}</span>
                </div>
                <p className="description">{a.description}</p>
                <small>Publié le {date(a.createdAt, true)}</small>
                <Action a={a} origine={origine} />
              </div>
            </section>
          )}
        </Data>
        <section>
          <h2>À savoir</h2>
          <Consignes icones={[LockKeyhole, MessageCircle, Handshake]} />
        </section>
      </div>
    </div>
  )
}
