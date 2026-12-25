import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { MapPin, Menu, X, LogOut, ChevronDown, Plus, ArrowUpRight, Search, HandHeart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useEnvoi } from '../services/outils'
import { Notice } from './Ui'
export function Marque() {
  return (
    <Link className="marque" to="/">
      <i>
        <MapPin size={26} strokeWidth={2.6} />
      </i>
      <span>
        Campus<b>Find</b>
      </span>
    </Link>
  )
}
export default function Navigation() {
  const [menu, ouvrir] = useState(false)
  const [choix, choisir] = useState(false)
  const { user, logout } = useAuth()
  const { send, busy, error } = useEnvoi()
  const navigate = useNavigate()
  const ici = useLocation()
  useEffect(() => {
    function fin(e) {
      if (e.key === 'Escape' || (e.type === 'click' && !e.target.closest('header'))) {
        ouvrir(false)
        choisir(false)
      }
    }
    document.addEventListener('keydown', fin)
    document.addEventListener('click', fin)
    return () => {
      document.removeEventListener('keydown', fin)
      document.removeEventListener('click', fin)
    }
  }, [])
  return (
    <>
      <header
        onClick={(e) => {
          if (e.target.closest('a')) {
            ouvrir(false)
            choisir(false)
          }
        }}
      >
        <div className="wrap barre">
          <Marque />
          <button
            className="icon mobile"
            aria-expanded={menu}
            aria-label="Menu"
            onClick={() => ouvrir(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <div className={'liens ' + (menu ? 'ouvert' : '')}>
            <nav aria-label="Navigation principale">
              <NavLink to="/" end>
                Accueil
              </NavLink>
              <NavLink to="/annonces">Annonces</NavLink>
              <NavLink to="/campus">Infos campus</NavLink>
              {user && <NavLink to="/statistiques">Statistiques</NavLink>}
            </nav>
            {user ? (
              <div className="actions">
                <div className="relative">
                  <button
                    className="btn primary compact"
                    aria-expanded={choix}
                    onClick={() => choisir(!choix)}
                  >
                    <Plus />
                    Déclarer
                    <ChevronDown size={16} />
                  </button>
                  {choix && (
                    <div className="choix">
                      <Link to="/declarer/perdu">
                        <Search />
                        J’ai perdu
                      </Link>
                      <Link to="/declarer/trouve">
                        <HandHeart />
                        J’ai trouvé
                      </Link>
                    </div>
                  )}
                </div>
                <Link className="compte" to="/mon-espace">
                  <span>{user.nom.charAt(0)}</span>Mon espace
                </Link>
                <button
                  disabled={busy}
                  title="Déconnexion"
                  aria-label="Déconnexion"
                  className="icon"
                  onClick={() =>
                    send(async () => {
                      await logout()
                      navigate('/', { replace: true })
                    })
                  }
                >
                  <LogOut size={19} />
                </button>
              </div>
            ) : (
              <Link className="btn primary compact" to="/connexion" state={ici.state}>
                Connexion <ArrowUpRight />
              </Link>
            )}
          </div>
        </div>
      </header>
      <Notice error={error} />
    </>
  )
}
