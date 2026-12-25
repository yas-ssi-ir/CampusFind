import { useState } from 'react'
import { CheckCheck } from 'lucide-react'
export default function ConfirmationRemise({ confirmer, busy }) {
  const [ouvert, setOuvert] = useState(false)
  if (!ouvert)
    return (
      <button className="btn primary" onClick={() => setOuvert(true)}>
        <CheckCheck />
        Confirmer la remise
      </button>
    )
  return (
    <div className="secret">
      <p>Avez-vous remis l’objet en main propre ? Cette confirmation est définitive.</p>
      <div className="actions">
        <button disabled={busy} className="btn primary compact" onClick={confirmer}>
          Oui, objet remis
        </button>
        <button disabled={busy} className="link" onClick={() => setOuvert(false)}>
          Annuler
        </button>
      </div>
    </div>
  )
}
