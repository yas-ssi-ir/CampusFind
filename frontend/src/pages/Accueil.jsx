import { Link } from 'react-router-dom'
import {
  Search,
  HandHeart,
  GraduationCap,
  ArrowRight,
  ScanSearch,
  MessagesSquare,
  Handshake,
} from 'lucide-react'
import art from '../assets/campus.svg'
import { useAuth } from '../context/AuthContext'
import { useData } from '../services/outils'
import { Data } from '../components/Ui'
import CarteAnnonce from '../components/CarteAnnonce'
function Dernieres() {
  const source = useData('/annonces', true)
  return (
    <Data source={source}>
      {(liste) =>
        liste.length > 0 && (
          <section>
            <div className="ligne">
              <h2>Dernières annonces</h2>
              <Link to="/annonces">
                Tout voir <ArrowRight size={18} />
              </Link>
            </div>
            <div className="cartes">
              {liste.slice(0, 3).map((a) => (
                <CarteAnnonce key={a.id} a={a} />
              ))}
            </div>
          </section>
        )
      }
    </Data>
  )
}
export default function Accueil() {
  const { user } = useAuth()
  return (
    <div className="accueil">
      <section className="hero">
        <div>
          <span className="school">
            <GraduationCap size={18} /> ENSA d’Oujda
          </span>
          <h1>
            Un objet perdu ?<br />
            <em>Retrouvons-le.</em>
          </h1>
          <p>Signalez une perte, publiez une trouvaille ou parcourez les annonces de votre campus.</p>
          <div className="actions">
            <Link to="/declarer/perdu" className="btn primary">
              <Search />
              J’ai perdu
            </Link>
            <Link to="/declarer/trouve" className="btn blanc">
              <HandHeart />
              J’ai trouvé
            </Link>
          </div>
          <Link className="vers" to="/annonces">
            Rechercher un objet <ArrowRight size={18} />
          </Link>
        </div>
        <img alt="" src={art} />
      </section>
      {user && <Dernieres />}
      <section>
        <div className="ligne">
          <h2>Comment ça marche ?</h2>
          <Link to="/campus">
            Infos campus <ArrowRight size={17} />
          </Link>
        </div>
        <div className="cartes etapes">
          {[
            [
              ScanSearch,
              'Cherchez ou déclarez',
              'Filtrez les annonces par lieu et par date ou publiez la vôtre.',
            ],
            [
              MessagesSquare,
              'Donnez un indice',
              'Vous reconnaissez votre objet ? Décrivez un signe distinctif en privé.',
            ],
            [
              Handshake,
              'Retrouvez votre objet',
              'Fixez un rendez-vous sur le campus, puis confirmez la remise.',
            ],
          ].map(([Icon, t, p], i) => (
            <article className="panel" key={t}>
              <span className="num">0{i + 1}</span>
              <div className="pict">
                <Icon />
              </div>
              <h3>{t}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
