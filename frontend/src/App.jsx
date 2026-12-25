import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navigation, { Marque } from './components/Navigation'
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
export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <>
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <Navigation />
      <main id="contenu" className="wrap" key={pathname}>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/campus" element={<InfosCampus />} />
          <Route element={<Prive />}>
            <Route path="/declarer/trouve" element={<ObjetTrouve />} />
            <Route path="/declarer/perdu" element={<ObjetPerdu />} />
            <Route path="/annonces" element={<Annonces />} />
            <Route path="/annonces/:id" element={<DetailAnnonce />} />
            <Route path="/mon-espace" element={<MonEspace />} />
            <Route path="/annonces/:id/reclamer" element={<Reclamation />} />
            <Route path="/demandes-recues" element={<DemandesRecues />} />
            <Route path="/restitutions" element={<Restitutions />} />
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
      <footer>
        <div className="wrap">
          <Marque />
          <span>Projet étudiant · ENSA d’Oujda</span>
          <Link to="/campus">Consignes de remise</Link>
        </div>
      </footer>
    </>
  )
}
