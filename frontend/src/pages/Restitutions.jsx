import { Link } from 'react-router-dom'
import { MapPin, CalendarDays } from 'lucide-react'
import { date, instant, useData, useEnvoi } from '../services/outils'
import http from '../services/http'
import Choix from '../components/Choix'
import { Data, Etat, Vide, Champ, Notice } from '../components/Ui'
import Espace from '../components/Espace'
import ConfirmationRemise from '../components/ConfirmationRemise'
function Remise({ r, reload }) {
  const { busy, error, send } = useEnvoi()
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
    <article className="panel pile">
      <div className="ligne">
        <h3>
          <Link to={'/annonces/' + r.annonceId}>{r.objet}</Link>
        </h3>
        <Etat code={r.statut} />
      </div>
      <div>
        <small>Remise de l’objet</small>
        <div>
          <strong>{r.auteur}</strong> → {r.demandeur}
        </div>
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
          <form className="pile" onSubmit={planifier}>
            <Champ name={champ('lieuId')} label="Lieu de remise" error={erreurs}>
              <Choix source="/lieux" required />
            </Champ>
            <Champ name={champ('datePrevue')} label="Date et heure du rendez-vous (Maroc)" error={erreurs}>
              <input type="datetime-local" required />
            </Champ>
            <button className="btn primary" disabled={busy}>
              Planifier le rendez-vous
            </button>
          </form>
        ) : (
          <p>L’auteur va proposer un lieu et une date.</p>
        ))}
      {r.estAuteur && r.statut === 'PLANIFIEE' && <ConfirmationRemise busy={busy} confirmer={confirmer} />}
      <Notice error={error} />
    </article>
  )
}
export default function Restitutions() {
  const source = useData('/restitutions', true)
  return (
    <>
      <Espace />
      <Data source={source}>
        {(liste) =>
          liste.length ? (
            <div className="cartes deux">
              {liste.map((r) => (
                <Remise key={r.id} r={r} reload={source.reload} />
              ))}
            </div>
          ) : (
            <Vide>Aucune remise pour le moment.</Vide>
          )
        }
      </Data>
    </>
  )
}
