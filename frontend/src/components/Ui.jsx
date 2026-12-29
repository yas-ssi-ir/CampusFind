import { cloneElement, useState } from 'react'
import { Link } from 'react-router-dom'
import { LoaderCircle, Inbox, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
export const statuts = {
  PERDU: 'Perdu',
  TROUVE: 'Trouvé',
  DISPONIBLE: 'Disponible',
  EN_RECHERCHE: 'En recherche',
  RESERVE: 'Réservé',
  RESTITUE: 'Restitué',
  ACCEPTEE: 'Acceptée',
  REFUSEE: 'Refusée',
  EN_ATTENTE: 'En attente',
  A_PLANIFIER: 'À planifier',
  PLANIFIEE: 'Planifiée',
  TERMINEE: 'Terminée',
}
export const Etat = ({ code }) => <span className={'etat ' + code}>{statuts[code]}</span>
export const Attente = () => (
  <div role="status" className="milieu">
    <LoaderCircle className="spin" /> Chargement…
  </div>
)
export const Vide = ({ children }) => (
  <div className="vide">
    <Inbox size={32} />
    <strong>{children}</strong>
  </div>
)
export function Notice({ error, ok, retry }) {
  if (!error && !ok) return null
  return (
    <div className={'notice ' + (error ? 'danger' : '')} role={error ? 'alert' : 'status'}>
      {error ? <AlertCircle /> : <CheckCircle2 />}
      <span>{error?.message || ok}</span>
      {retry && (
        <button type="button" className="link" onClick={retry}>
          Réessayer
        </button>
      )}
    </div>
  )
}
export function Data({ source, children }) {
  return (
    <>
      {source.error && <Notice error={source.error} retry={source.reload} />}
      {source.data != null ? children(source.data) : !source.error && <Attente />}
    </>
  )
}
export function Entete({ rubrique, titre, texte, children }) {
  return (
    <div className="entete">
      <div>
        <div className="kicker">{rubrique}</div>
        <h1>{titre}</h1>
        {texte && <p>{texte}</p>}
      </div>
      {children}
    </div>
  )
}
export const Retour = ({ to = '/annonces', state, children = 'Retour aux annonces' }) => (
  <Link className="retour" to={to} state={state}>
    <ArrowLeft size={17} />
    {children}
  </Link>
)
export function Champ({ label, name, error, children, help, wide = false, icone: Icone }) {
  const [alerte, setAlerte] = useState('')
  function signaler(event) {
    const { validity } = event.target
    setAlerte(validity.valueMissing ? 'Ce champ est obligatoire.'
      : validity.rangeOverflow ? 'Choisissez une date passée ou celle d’aujourd’hui.'
      : 'Vérifiez cette valeur.')
  }
  const e = alerte || error?.fields?.[name]
  return (
    <div className={'champ ' + (wide ? 'wide' : '')} onInvalid={signaler} onInput={() => setAlerte('')}>
      <label htmlFor={name}>{Icone && <Icone aria-hidden="true" />}{label}</label>
      {cloneElement(children, {
        name,
        id: name,
        'aria-invalid': !!e,
        'aria-describedby': e || help ? name + '-detail' : undefined,
      })}
      {(help || e) && (
        <small id={name + '-detail'} className={e ? 'err' : ''}>
          {e || help}
        </small>
      )}
    </div>
  )
}
