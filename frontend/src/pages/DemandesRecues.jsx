import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import Espace from '../components/Espace'
import Demande from '../components/Demande'
import { Data, Notice, Vide } from '../components/Ui'
import { useData, useEnvoi } from '../services/outils'
import http from '../services/http'
export default function DemandesRecues() {
  const source = useData('/reclamations/recues', true)
  const { busy, error, send } = useEnvoi()
  const [ok, setOk] = useState('')
  function decider(r, decision) {
    const oui = decision === 'ACCEPTER'
    if (
      !window.confirm(
        oui
          ? 'Accepter la demande de ' +
              r.demandeur +
              ' et refuser les autres demandes en attente pour cet objet ?'
          : 'Refuser la demande de ' + r.demandeur + ' ?',
      )
    )
      return
    setOk('')
    send(async () => {
      try {
        await http.patch('/reclamations/' + r.id + '/decision', { decision })
        setOk(oui ? 'Demande acceptée. Planifiez maintenant le rendez-vous.' : 'Demande refusée.')
      } finally {
        source.reload()
      }
    })
  }
  return (
    <>
      <Espace />
      <Notice error={error} ok={ok} />
      <Data source={source}>
        {(liste) => {
          const groupes = new Map()
          for (const r of liste) {
            if (!groupes.has(r.annonceId)) groupes.set(r.annonceId, [])
            groupes.get(r.annonceId).push(r)
          }
          return !liste.length ? (
            <Vide>Aucune demande reçue.</Vide>
          ) : (
            [...groupes].map(([id, rows]) => (
              <section key={id}>
                <h2>
                  <Link to={'/annonces/' + id}>
                    {rows[0].objet} · n° {id}
                  </Link>
                </h2>
                <div className="cartes deux">
                  {rows.map((r) => (
                    <Demande key={r.id} r={r} recue>
                      {r.statut === 'EN_ATTENTE' && (
                        <div className="actions">
                          <button
                            disabled={busy}
                            className="btn primary compact"
                            onClick={() => decider(r, 'ACCEPTER')}
                          >
                            <Check />
                            Accepter
                          </button>
                          <button
                            disabled={busy}
                            className="btn blanc compact"
                            onClick={() => decider(r, 'REFUSER')}
                          >
                            <X />
                            Refuser
                          </button>
                        </div>
                      )}
                    </Demande>
                  ))}
                </div>
              </section>
            ))
          )
        }}
      </Data>
    </>
  )
}
