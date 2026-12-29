import { useId, useState } from 'react'
import { CheckCheck } from 'lucide-react'

export default function ConfirmationRemise({ confirmer, busy }) {
  const [etat, changer] = useState('initial')
  const question = useId()
  function annuler() {
    if (!busy) changer('annule')
  }
  if (etat !== 'ouvert') {
    return (
      <button type="button" className="btn primary" autoFocus={etat === 'annule'} onClick={() => changer('ouvert')}>
        <CheckCheck aria-hidden="true" />
        Confirmer la remise
      </button>
    )
  }
  return (
    <div className="secret" role="group" aria-labelledby={question}
      onKeyDown={(e) => { if (e.key === 'Escape') annuler() }}>
      <p id={question}>Avez-vous remis l’objet en main propre ? Cette confirmation est définitive.</p>
      <div className="actions">
        <button type="button" disabled={busy} className="btn primary compact" onClick={confirmer}>
          Oui, objet remis
        </button>
        <button type="button" disabled={busy} className="link" autoFocus onClick={annuler}>
          Annuler
        </button>
      </div>
    </div>
  )
}
