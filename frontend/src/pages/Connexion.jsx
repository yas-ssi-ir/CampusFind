import { Navigate, useLocation } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useEnvoi } from '../services/outils'
import { Notice, Attente } from '../components/Ui'
import casque from '../assets/casque.png'

function Illustration() {
  return (
    <div className="affiche">
      <div className="ecole"><GraduationCap aria-hidden="true" />ENSA d’Oujda</div>
      <p>Un objet perdu ?<span>Retrouvons-le.</span></p>
      <svg className="trace" viewBox="0 0 440 260" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-14 159C37 192 114 162 77 103C45 52 35 143 103 134C206 120 320 244 458 81"
          stroke="currentColor" opacity=".65" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 8" fill="none" />
        <g fill="currentColor">
          <path d="M382 20q1 18 15 19q-14 1-15 18q-2-17-16-18q14-1 16-19Z" />
          <path d="M405 50q1 11 10 12q-9 1-10 11q-1-10-10-11q9-1 10-12Z" />
        </g>
        <path fill="#f7a04c" d="M77 195q2 14 13 16q-11 1-13 15q-1-14-13-15q11-2 13-16Z" />
      </svg>
      <span className="repere"><MapPin aria-hidden="true" /></span>
      <img src={casque} width="224" height="190" alt="" />
    </div>
  )
}

export default function Connexion() {
  const { user, login, expired } = useAuth()
  const { state } = useLocation()
  const { send, error, busy } = useEnvoi()
  const [visible, setVisible] = useState(false)
  if (user === undefined) return <Attente />
  if (user) return <Navigate replace to={state?.retour || '/mon-espace'} />

  function connecter(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setVisible(false)
    send(() => login(form))
  }

  return (
    <div className="cadre-site">
      <div className="connexion">
        <Illustration />
        <form onSubmit={connecter}>
          <h1>Connexion</h1>
          <p>Accédez à votre espace CampusFind.</p>
          {expired && !error && <p className="expiration" role="status">Votre session a expiré. Reconnectez-vous pour continuer.</p>}
          <Notice error={error} />
          <label htmlFor="username">Adresse e-mail</label>
          <div className="saisie">
            <Mail aria-hidden="true" />
            <input id="username" name="username" type="email" autoComplete="username"
              placeholder="prenom@example.test" required />
          </div>
          <label htmlFor="password">Mot de passe</label>
          <div className="saisie">
            <LockKeyhole aria-hidden="true" />
            <input id="password" name="password" type={visible ? 'text' : 'password'}
              autoComplete="current-password" placeholder="••••••••••••" required />
            <button
              type="button"
              aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              aria-controls="password"
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          <button className="bouton-bleu" disabled={busy}>
            {busy ? 'Connexion…' : 'Se connecter'} <ArrowRight aria-hidden="true" />
          </button>
          <small><ShieldCheck aria-hidden="true" />Accès réservé aux membres du campus.</small>
        </form>
      </div>
    </div>
  )
}
