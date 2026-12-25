import { useNavigate, useParams } from 'react-router-dom'
import { LockKeyhole, Send } from 'lucide-react'
import { Champ, Data, Retour, Entete, Notice, Vide } from '../components/Ui'
import DepotFichier from '../components/DepotFichier'
import { useData, useEnvoi } from '../services/outils'
import http from '../services/http'
export default function Reclamation() {
  const { id } = useParams()
  const path = '/annonces/' + id
  const source = useData(path)
  const { busy, error, send } = useEnvoi()
  const navigate = useNavigate()
  function submit(e) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    send(async () => {
      await http.post(path + '/reclamations', data)
      navigate('/mon-espace?vue=demandes', { replace: true, state: { ok: 'Votre demande a été envoyée.' } })
    })
  }
  return (
    <section className="taille">
      <Retour to={path}>Retour à la fiche</Retour>
      <Data source={source}>
        {(a) =>
          a.peutReclamer ? (
            <>
              <Entete rubrique="Réclamation" titre={a.nom} />
              <form className="panel pile" onSubmit={submit}>
                <div className="conseil">
                  <LockKeyhole />
                  Seuls l’auteur de cette annonce et vous pouvez lire votre message, le signe distinctif et la
                  preuve.
                </div>
                <Champ label="Message à l’auteur" name="message" error={error}>
                  <textarea rows={3} maxLength={800} required />
                </Champ>
                <Champ label="Signe distinctif privé" name="justification" error={error}>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    required
                    placeholder="Quel détail permet de vous identifier comme propriétaire ?"
                  />
                </Champ>
                <DepotFichier error={error} prive />
                <Notice error={error} />
                <button className="btn primary" disabled={busy}>
                  <Send />
                  Envoyer ma demande
                </button>
              </form>
            </>
          ) : (
            <Vide>Vous ne pouvez pas réclamer cet objet.</Vide>
          )
        }
      </Data>
    </section>
  )
}
