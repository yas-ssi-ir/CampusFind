import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import {
  ChartColumn, CircleUserRound, GraduationCap, House, LogOut, Menu, PackageCheck, Plus, Search, X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useEnvoi } from '../services/outils'
import { LiensEspace } from './Espace'
import { Notice } from './Ui'

export function Marque() {
  return (
    <Link className="marque" to="/" aria-label="CampusFind, accueil">
      <Search strokeWidth={3.1} aria-hidden="true" />CampusFind
    </Link>
  )
}

function LiensPrincipaux({ membre, mobile = false }) {
  return (
    <>
      <NavLink to="/" end>{mobile && <House aria-hidden="true" />}Accueil</NavLink>
      <NavLink to="/annonces">{mobile && <Search aria-hidden="true" />}Annonces</NavLink>
      <NavLink to="/campus">{mobile && <GraduationCap aria-hidden="true" />}Infos campus</NavLink>
      {membre && (
        <NavLink to="/statistiques">{mobile && <ChartColumn aria-hidden="true" />}Statistiques</NavLink>
      )}
    </>
  )
}

function Declarations() {
  return (
    <>
      <Link to="/declarer/perdu"><Search aria-hidden="true" />J’ai perdu</Link>
      <Link to="/declarer/trouve"><PackageCheck aria-hidden="true" />J’ai trouvé</Link>
    </>
  )
}

export default function Navigation() {
  const [menu, ouvrir] = useState(null)
  const declencheur = useRef(null)
  const { user, logout } = useAuth()
  const { send, busy, error } = useEnvoi()
  const navigate = useNavigate()
  const ici = useLocation()

  function bouton(nom) {
    return {
      type: 'button',
      'aria-expanded': menu === nom,
      'aria-controls': menu === nom ? 'menu-' + nom : undefined,
      onClick(e) {
        declencheur.current = e.currentTarget
        ouvrir(menu === nom ? null : nom)
      },
    }
  }

  useEffect(() => {
    if (!menu) return
    function fermer() {
      ouvrir(null)
    }
    function dehors(e) {
      // Le chemin initial reste valable même quand l’icône du bouton change.
      if (!e.composedPath().includes(declencheur.current?.parentElement)) fermer()
    }
    function echap(e) {
      if (e.key === 'Escape') {
        fermer()
        declencheur.current?.focus()
      }
    }
    window.addEventListener('resize', fermer)
    document.addEventListener('pointerdown', dehors)
    document.addEventListener('focusin', dehors)
    document.addEventListener('keydown', echap)
    return () => {
      window.removeEventListener('resize', fermer)
      document.removeEventListener('pointerdown', dehors)
      document.removeEventListener('focusin', dehors)
      document.removeEventListener('keydown', echap)
    }
  }, [menu])

  function deconnecter() {
    ouvrir(null)
    send(async () => {
      await logout()
      navigate('/', { replace: true })
    })
  }

  return (
    <>
      <header
        className="entete-site"
        onClick={(e) => {
          if (e.target.closest('a')) ouvrir(null)
        }}
      >
        <div className="cadre-site">
          <div className={'barre' + (user ? '' : ' visiteur')}>
            <div className="menu-mobile">
              <button className="hamburger" aria-label="Menu" {...bouton('mobile')}>
                {menu === 'mobile' ? <X /> : <Menu />}
              </button>
              {menu === 'mobile' && (
                <nav className="deroulant" aria-label="Navigation mobile" id="menu-mobile">
                  <LiensPrincipaux membre={user} mobile />
                  <hr />
                  <Declarations />
                </nav>
              )}
            </div>
            <Marque />
            <nav className="nav-large" aria-label="Navigation principale">
              <LiensPrincipaux membre={user} />
            </nav>
            {user ? (
              <div className="commandes">
                <div className="menu-declarer">
                  <button className="bouton-bleu" {...bouton('declarer')}>
                    <Plus aria-hidden="true" />Déclarer
                  </button>
                  {menu === 'declarer' && (
                    <div className="deroulant" id="menu-declarer"><Declarations /></div>
                  )}
                </div>
                <div className="menu-compte">
                  <button className="avatar" aria-label="Mon espace" {...bouton('compte')}>
                    <span>{user.nom.charAt(0).toUpperCase()}</span>
                  </button>
                  {menu === 'compte' && (
                    <nav className="deroulant" aria-label="Compte" id="menu-compte">
                      <strong><CircleUserRound aria-hidden="true" />{user.nom}</strong>
                      <hr />
                      <LiensEspace />
                      <hr />
                      <button type="button" disabled={busy} onClick={deconnecter}>
                        <LogOut aria-hidden="true" />Déconnexion
                      </button>
                    </nav>
                  )}
                </div>
              </div>
            ) : (
              <Link className="bouton-bleu" to="/connexion" state={ici.state}>Connexion</Link>
            )}
          </div>
        </div>
      </header>
      <Notice error={error} />
    </>
  )
}
