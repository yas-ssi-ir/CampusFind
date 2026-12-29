import { ShieldCheck } from 'lucide-react'
import { Data } from './Ui'
import { useData } from '../services/outils'

export function SourceConsigne({ ligne }) {
  if (!ligne.source || !ligne.dateVerification) return null
  return (
    <small>
      {[ligne.service, ligne.contactOfficiel, ligne.source, ligne.dateVerification].filter(Boolean).join(' · ')}
    </small>
  )
}

export default function Consignes({ icones = [] }) {
  const source = useData('/campus')
  return (
    <Data source={source}>
      {(rows) => (
        <div className="cartes">
          {rows.map((r, index) => {
            const Icon = icones[index] || ShieldCheck
            return (
              <article className="panel" key={r.id}>
                <Icon aria-hidden="true" className="turq" />
                <h3>{r.titre}</h3>
                <p>{r.consignes}</p>
                <SourceConsigne ligne={r} />
              </article>
            )
          })}
        </div>
      )}
    </Data>
  )
}
