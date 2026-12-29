import { useOutletContext, useSearchParams } from 'react-router-dom'
import { useData } from '../services/outils'
import { Data, Vide } from '../components/Ui'
import FicheEspace from '../components/FicheEspace'
import MesDemandes from './MesDemandes'
function Liste({ historique }) {
  const source = useData('/me/annonces', true)
  const { compteurs, remises } = useOutletContext()
  const dates = new Map(remises.data?.map((r) => [r.annonceId, r.dateEffective]))
  return (
    <Data source={source}>
      {(liste) => {
        const lignes = liste.filter((a) => !historique || a.statut === 'RESTITUE')
        return lignes.length ? (
          lignes.map((a) => {
            const nombre = compteurs.get(a.id)
            return (
              <FicheEspace key={a.id} annonce={a}
                date={historique ? dates.get(a.id) : a.dateEvenement}
                detail={nombre && nombre + ' demande' + (nombre > 1 ? 's' : '')}
              />
            )
          })
        ) : (
          <Vide>
            {historique ? 'Aucun objet rendu pour le moment.' : 'Vous n’avez pas encore publié d’annonce.'}
          </Vide>
        )
      }}
    </Data>
  )
}
export default function MonEspace() {
  const [params] = useSearchParams()
  const vue = params.get('vue')
  return vue === 'demandes' ? <MesDemandes /> : <Liste historique={vue === 'historique'} />
}
