import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/plus-jakarta-sans/index.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles/app.css'
import './styles/navigation.css'
import './styles/accueil.css'
import './styles/connexion.css'
import './styles/espace.css'
import './styles/annonces.css'
import './styles/formulaires.css'
import './styles/campus.css'
import App from './App'
import { AuthProvider } from './context/AuthContext'
ReactDOM.createRoot(document.getElementById('root')).render(
  // La navigation et la fermeture de session doivent être rendues ensemble.
  <BrowserRouter useTransitions={false}>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>,
)
