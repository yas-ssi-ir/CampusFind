import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Fingerprint, MessageCircle, Send } from 'lucide-react'
import { BandeauFormulaire, Envoi, TexteCompte } from '../components/Formulaire'
import { Champ, Data, Retour, Vide } from '../components/Ui'
import DepotFichier from '../components/DepotFichier'
import { useData, useEnvoi } from '../services/outils'
import http from '../services/http'
export default function Reclamation() {
  const { state } = useLocation()
  const { id } = useParams()
  const path = '/annonces/' + id
  const source = useData(path)
  const { busy, error, send, corriger } = useEnvoi()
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
    <div className="cadre-site">
      <section className="formulaire-objet">
        <Retour to={path} state={state}>Retour à la fiche</Retour>
        <Data source={source}>
          {(a) =>
            a.peutReclamer ? (
              <>
                <BandeauFormulaire annonce={a} />
                <form onSubmit={submit} onInput={(e) => corriger(e.target.name)}>
                  <Champ wide icone={MessageCircle} label="Message à l’auteur" name="message" error={error}>
                    <TexteCompte maxLength={800} placeholder="Expliquez quand et où vous avez perdu cet objet…" />
                  </Champ>
                  <Champ icone={Fingerprint} label="Signe distinctif privé" name="justification" error={error}>
                    <TexteCompte
                      maxLength={1000}
                      placeholder="Indiquez un détail absent de l’annonce que vous seul connaissez…"
                    />
                  </Champ>
                  <DepotFichier error={error} corriger={corriger} prive />
                  <Envoi prive busy={busy} error={error}>
                    <Send aria-hidden="true" />Envoyer ma demande
                  </Envoi>
                </form>
              </>
            ) : (
              <Vide>Vous ne pouvez pas réclamer cet objet.</Vide>
            )
          }
        </Data>
      </section>
    </div>
  )
}
