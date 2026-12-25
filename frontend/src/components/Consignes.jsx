import { ShieldCheck } from 'lucide-react'
import { Data } from './Ui'
import { useData } from '../services/outils'
export default function Consignes() {
  const source = useData('/campus')
  return (
    <Data source={source}>
      {(rows) => (
        <div className="cartes">
          {rows.map((r) => (
            <article className="panel" key={r.id}>
              <ShieldCheck className="turq" />
              <h3>{r.titre}</h3>
              <p>{r.consignes}</p>
              {r.source && r.dateVerification && (
                <small>
                  {r.service} {r.contactOfficiel} · {r.source} · {r.dateVerification}
                </small>
              )}
            </article>
          ))}
        </div>
      )}
    </Data>
  )
}
