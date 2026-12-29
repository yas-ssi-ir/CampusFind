import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import Navigation, { Marque } from './components/Navigation'
import Espace from './components/Espace'
import Prive from './routes/Prive'
import Accueil from './pages/Accueil'
import Connexion from './pages/Connexion'
import InfosCampus from './pages/InfosCampus'
import ObjetPerdu from './pages/ObjetPerdu'
import ObjetTrouve from './pages/ObjetTrouve'
import Annonces from './pages/Annonces'
import DetailAnnonce from './pages/DetailAnnonce'
import MonEspace from './pages/MonEspace'
import Reclamation from './pages/Reclamation'
import DemandesRecues from './pages/DemandesRecues'
import Restitutions from './pages/Restitutions'
import Statistiques from './pages/Statistiques'

const titres = {
  '/': 'Accueil',
  '/connexion': 'Connexion',
  '/campus': 'Infos campus',
  '/declarer/trouve': 'Déclarer une trouvaille',
  '/declarer/perdu': 'Déclarer une perte',
  '/annonces': 'Annonces',
  '/mon-espace': 'Mes annonces',
  '/demandes-recues': 'Demandes reçues',
  '/restitutions': 'Rendez-vous',
  '/statistiques': 'Statistiques',
}

function titrePage(chemin, recherche) {
  if (chemin === '/mon-espace') {
    const vue = new URLSearchParams(recherche).get('vue')
    if (vue === 'demandes') return 'Mes demandes'
    if (vue === 'historique') return 'Historique'
  }
  if (/^\/annonces\/[^/]+\/reclamer$/.test(chemin)) return 'Réclamer un objet'
  if (/^\/annonces\/[^/]+$/.test(chemin)) return 'Détail de l’annonce'
  return titres[chemin] || 'Page introuvable'
}

export default function App() {
  const { pathname, search } = useLocation()
  const titre = titrePage(pathname.replace(/\/$/, '') || '/', search)
  const contenu = useRef(null)
  const precedent = useRef(pathname)
  const pageClaire = ['/', '/connexion', '/mon-espace', '/demandes-recues', '/restitutions'].includes(pathname)
    || /^\/(campus|statistiques)\/?$/.test(pathname)
    || /^\/annonces(?:\/[^/]+(?:\/reclamer)?)?\/?$/.test(pathname)
    || /^\/declarer\/(perdu|trouve)\/?$/.test(pathname)
  useEffect(() => {
    document.title = titre + ' · CampusFind · ENSA d’Oujda'
  }, [titre])
  useEffect(() => {
    window.scrollTo(0, 0)
    if (precedent.current !== pathname) contenu.current.focus({ preventScroll: true })
    precedent.current = pathname
  }, [pathname])
  return (
    <>
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <Navigation />
      <main ref={contenu} tabIndex={-1} id="contenu" aria-label={titre}
        className={pageClaire ? 'page-claire' : 'wrap'} key={pathname}>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/campus" element={<InfosCampus />} />
          <Route element={<Prive />}>
            <Route path="/declarer/trouve" element={<ObjetTrouve />} />
            <Route path="/declarer/perdu" element={<ObjetPerdu />} />
            <Route path="/annonces" element={<Annonces />} />
            <Route path="/annonces/:id" element={<DetailAnnonce />} />
            <Route path="/annonces/:id/reclamer" element={<Reclamation />} />
            <Route element={<Espace />}>
              <Route path="/mon-espace" element={<MonEspace />} />
              <Route path="/demandes-recues" element={<DemandesRecues />} />
              <Route path="/restitutions" element={<Restitutions />} />
            </Route>
            <Route path="/statistiques" element={<Statistiques />} />
          </Route>
          <Route
            path="*"
            element={
              <section className="panel">
                <h1>Page introuvable</h1>
                <Link to="/">Revenir à l’accueil</Link>
              </section>
            }
          />
        </Routes>
      </main>
      {!pageClaire && (
        <footer>
          <div className="wrap">
            <Marque />
            <span>Projet étudiant · ENSA d’Oujda</span>
            <Link to="/campus">Consignes de remise</Link>
          </div>
        </footer>
      )}
    </>
  )
}
