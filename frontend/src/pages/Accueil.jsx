import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, ChevronDown, CircleHelp, GraduationCap, Handshake, LockKeyhole, MapPin, Search,
} from 'lucide-react'
import Declarations from '../components/Declarations'
import { useAuth } from '../context/AuthContext'
import { useData } from '../services/outils'
import { Data, Etat } from '../components/Ui'
import Photo from '../components/Photo'
import BarreRecherche from '../components/BarreRecherche'

function Dernieres() {
  const source = useData('/annonces', true)
  return (
    <section className="recentes" aria-labelledby="dernieres">
      <div className="titre-recentes">
        <h2 id="dernieres">Dernières annonces</h2>
        <Link to="/annonces">Tout voir <ArrowRight aria-hidden="true" /></Link>
      </div>
      <Data source={source}>
        {(liste) => liste.length ? (
          <div className="apercus">
            {liste.slice(0, 3).map((a) => (
              <Link key={a.id} className="apercu" to={'/annonces/' + a.id} state={{ origine: '/' }}>
                <span className="miniature" aria-hidden="true"><Photo a={a} compacte /></span>
                <span className="resume-objet">
                  <Etat code={a.type} />
                  <strong>{a.nom}</strong>
                  <span className="lieu"><MapPin aria-hidden="true" />{a.lieu}</span>
                </span>
              </Link>
            ))}
          </div>
        ) : <p>Aucune annonce pour le moment.</p>}
      </Data>
    </section>
  )
}

function Etapes() {
  return (
    <div className="etapes">
      {[
        [Search, 'Cherchez ou déclarez', 'Indiquez le nom de l’objet, le lieu ou un détail de sa description.'],
        [LockKeyhole, 'Gardez un indice privé', 'Réservez un signe distinctif à la personne qui pourra reconnaître l’objet.'],
        [Handshake, 'Organisez la remise', 'Choisissez un lieu fréquenté du campus et confirmez la remise après l’échange.'],
      ].map(([Icon, titre, texte]) => (
        <article key={titre}>
          <Icon aria-hidden="true" />
          <h3>{titre}</h3>
          <p>{texte}</p>
        </article>
      ))}
    </div>
  )
}

export default function Accueil() {
  const { user } = useAuth()
  const navigate = useNavigate()
  function rechercher(e) {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get('q').trim().replace(/\s+/g, ' ')
    navigate(q ? '/annonces?' + new URLSearchParams({ q }) : '/annonces')
  }
  return (
    <div className="cadre-site">
      <div className="accueil">
        <section className="intro">
          <div className="ecole"><GraduationCap aria-hidden="true" />ENSA d’Oujda</div>
          <h1>Que cherchez-vous ?</h1>
          <form role="search" onSubmit={rechercher}>
            <BarreRecherche />
          </form>
        </section>
        <Declarations />
        {user ? (
          <>
            <Dernieres />
            <details className="aide-accueil">
              <summary><CircleHelp aria-hidden="true" />Comment ça marche ?<ChevronDown aria-hidden="true" /></summary>
              <Etapes />
            </details>
          </>
        ) : (
          <section className="aide-visiteur">
            <h2>Comment ça marche ?</h2>
            <Etapes />
          </section>
        )}
      </div>
    </div>
  )
}
