import { Navigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, LogIn, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useEnvoi } from '../services/outils'
import { Champ, Notice, Attente } from '../components/Ui'
export default function Connexion() {
  const { user, login, expired } = useAuth()
  const { state } = useLocation()
  const { send, error, busy } = useEnvoi()
  const [visible, setVisible] = useState(false)
  if (user === undefined) return <Attente />
  if (user) return <Navigate replace to={state?.retour || '/annonces'} />
  return (
    <form
      className="panel connexion"
      onSubmit={(e) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        send(() => login(form))
      }}
    >
      <div className="pict">
        <LockKeyhole />
      </div>
      <h1>Connexion</h1>
      <p>
        {expired
          ? 'Votre session a expiré. Reconnectez-vous pour continuer.'
          : 'Utilisez le compte fourni par votre équipe.'}
      </p>
      <Champ name="username" label="Adresse e-mail">
        <input type="email" autoComplete="username" placeholder="prenom@example.test" required />
      </Champ>
      <div className="relative">
        <Champ name="password" label="Mot de passe">
          <input type={visible ? 'text' : 'password'} autoComplete="current-password" required />
        </Champ>
        <button
          type="button"
          className="icon oeil"
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </div>
      <Notice error={error} />
      <button className="btn primary w-100" disabled={busy}>
        {busy ? 'Connexion…' : 'Se connecter'}
        <LogIn />
      </button>
      <small>Accès réservé aux membres du campus.</small>
    </form>
  )
}
