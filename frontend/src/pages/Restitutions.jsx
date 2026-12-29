import { useOutletContext } from 'react-router-dom'
import { ArrowUpRight, MapPin, CalendarDays, ShieldCheck } from 'lucide-react'
import { date, instant, useData, useEnvoi } from '../services/outils'
import http from '../services/http'
import Choix from '../components/Choix'
import { Data, Vide, Champ, Notice } from '../components/Ui'
import { Miniature, LienAnnonce, Statut } from '../components/FicheEspace'
import ConfirmationRemise from '../components/ConfirmationRemise'
function Remise({ r, reload, annonce }) {
  const { busy, error, send, corriger } = useEnvoi()
  const path = '/restitutions/' + r.id
  const champ = (s) => s + '-' + r.id
  function planifier(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    send(async () => {
      await http.patch(path + '/planifier', {
        lieuId: Number(form.get(champ('lieuId'))),
        datePrevue: instant(form.get(champ('datePrevue'))),
      })
      reload()
    })
  }
  function confirmer() {
    send(async () => {
      await http.patch(path + '/confirmer')
      reload()
    })
  }
  const erreurs = {
    fields: { [champ('lieuId')]: error?.fields?.lieuId, [champ('datePrevue')]: error?.fields?.datePrevue },
  }
  return (
    <article className="bloc-espace remise">
      <div className="ligne">
        <div className="participants">
          <Miniature annonce={annonce || { nom: r.objet }} />
          <div>
            <h3>{r.objet}</h3>
            <small>{r.estAuteur
              ? (r.dateEffective ? 'Remis à ' : 'À remettre à ') + r.demandeur
              : (r.dateEffective ? 'Récupéré auprès de ' : 'À récupérer auprès de ') + r.auteur}</small>
          </div>
        </div>
        <Statut code={r.statut} />
      </div>
      {r.datePrevue && (
        <div className="meta">
          <span>
            <MapPin />
            {r.lieu}
          </span>
          <span>
            <CalendarDays />
            {date(r.datePrevue, true)} · Maroc
          </span>
        </div>
      )}
      {r.dateEffective && <p>Remis le {date(r.dateEffective, true)}</p>}
      {r.statut === 'A_PLANIFIER' &&
        (r.estAuteur ? (
          <form className="planifier" onSubmit={planifier} onInput={(e) => corriger(e.target.name.split('-')[0])}>
            <Champ name={champ('lieuId')} label="Lieu de remise" error={erreurs}>
              <Choix source="/lieux" required />
            </Champ>
            <Champ name={champ('datePrevue')} label="Date et heure du rendez-vous (Maroc)" error={erreurs}>
              <input type="datetime-local" required />
            </Champ>
            <button className="bouton-bleu" disabled={busy}>
              <CalendarDays aria-hidden="true" />Planifier le rendez-vous
            </button>
          </form>
        ) : (
          <p>L’auteur va proposer un lieu et une date.</p>
        ))}
      {r.estAuteur && r.statut === 'PLANIFIEE' && <ConfirmationRemise busy={busy} confirmer={confirmer} />}
      <Notice error={error} />
      <LienAnnonce id={r.annonceId}>Voir l’annonce <ArrowUpRight aria-hidden="true" /></LienAnnonce>
    </article>
  )
}
export default function Restitutions() {
  const { remises } = useOutletContext()
  const annonces = useData('/annonces')
  const parId = new Map(annonces.data?.map((a) => [a.id, a]))
  return (
    <>
      <Notice error={annonces.error} retry={annonces.reload} />
      <Data source={remises}>
        {(liste) =>
          liste.length ? (
            <>
              {liste.map((r) => (
                <Remise key={r.id} r={r} reload={remises.reload} annonce={parId.get(r.annonceId)} />
              ))}
              <p className="discretion"><ShieldCheck aria-hidden="true" />
                Heure du Maroc. Seuls les deux participants voient le lieu et l’heure de la remise.
              </p>
            </>
          ) : (
            <Vide>Aucune remise pour le moment.</Vide>
          )
        }
      </Data>
    </>
  )
}
