import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Check, ShieldCheck, X } from 'lucide-react'
import Demande from '../components/Demande'
import FicheEspace from '../components/FicheEspace'
import { Data, Notice, Vide } from '../components/Ui'
import { useData, useEnvoi } from '../services/outils'
import http from '../services/http'

function Decision({ r, busy, valider }) {
  const [choix, choisir] = useState(null)
  const origine = useRef(null)
  function ouvrir(e, decision) {
    origine.current = e.currentTarget
    choisir(decision)
  }
  useEffect(() => {
    if (!choix) origine.current?.focus()
  }, [choix])
  const oui = choix === 'ACCEPTER'
  return (
    <>
      <div className="actions" hidden={!!choix}>
        <button disabled={busy} className="bouton-bleu" onClick={(e) => ouvrir(e, 'ACCEPTER')}>
          <Check aria-hidden="true" />Accepter
        </button>
        <button disabled={busy} className="refuser" onClick={(e) => ouvrir(e, 'REFUSER')}>
          <X aria-hidden="true" />Refuser
        </button>
      </div>
      {choix && (
        <div className="decision" onKeyDown={(e) => { if (e.key === 'Escape') choisir(null) }}>
          <strong>{oui ? 'Accepter' : 'Refuser'} la demande de {r.demandeur} ?</strong>
          <p>{oui
            ? 'L’objet sera réservé à cette personne. Les autres demandes en attente seront refusées.'
            : 'L’objet restera disponible. Les autres demandes ne changeront pas.'}</p>
          <div className="actions">
            <button disabled={busy} className={oui ? 'bouton-bleu' : 'refuser'} onClick={() => {
              origine.current = null
              choisir(null)
              valider(r, choix)
            }}>
              {oui ? 'Accepter et réserver' : 'Confirmer le refus'}
            </button>
            <button disabled={busy} className="link" autoFocus onClick={() => choisir(null)}>Annuler</button>
          </div>
        </div>
      )}
    </>
  )
}

export default function DemandesRecues() {
  const { recues, remises, compteurs } = useOutletContext()
  const annonces = useData('/me/annonces', true)
  const parId = new Map(annonces.data?.map((a) => [a.id, a]))
  const { busy, error, send } = useEnvoi()
  const [ok, setOk] = useState('')

  function decider(r, decision) {
    setOk('')
    send(async () => {
      try {
        await http.patch('/reclamations/' + r.id + '/decision', { decision })
        setOk(decision === 'ACCEPTER' ? 'Demande acceptée. Planifiez maintenant le rendez-vous.' : 'Demande refusée.')
      } finally {
        recues.reload()
        remises.reload()
        annonces.reload()
      }
    })
  }

  return (
    <>
      <Notice error={error} ok={ok} />
      <Notice error={annonces.error} retry={annonces.reload} />
      <Data source={recues}>
        {(liste) => {
          if (!liste.length) return <Vide>Aucune demande reçue.</Vide>
          const groupes = new Map()
          for (const r of liste) {
            if (!groupes.has(r.annonceId)) groupes.set(r.annonceId, [])
            groupes.get(r.annonceId).push(r)
          }
          return [...groupes].sort(([a], [b]) => (compteurs.get(b) || 0) - (compteurs.get(a) || 0))
            .map(([id, rows]) => {
              const a = parId.get(id)
              return (
                <section key={id} className="groupe-demandes" aria-label={rows[0].objet}>
                  {a ? <FicheEspace annonce={a} date={a.dateEvenement} /> : <h2>{rows[0].objet}</h2>}
                  <div className="demandes-recues">
                    {rows.map((r) => (
                      <Demande key={r.id} r={r} recue terminee={a?.statut === 'RESTITUE'}>
                        {r.statut === 'EN_ATTENTE' && <Decision r={r} busy={busy} valider={decider} />}
                      </Demande>
                    ))}
                  </div>
                </section>
              )
            })
        }}
      </Data>
      {!!recues.data?.length && (
        <p className="discretion"><ShieldCheck aria-hidden="true" />
          Chaque justificatif reste accessible uniquement à l’auteur de l’annonce et à la personne qui l’a envoyé.
        </p>
      )}
    </>
  )
}
