import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { useData } from '../services/outils'
import { Data, Vide, Notice } from '../components/Ui'
import Demande from '../components/Demande'
import FicheEspace from '../components/FicheEspace'

function ListeEnvoyees({ demandes }) {
  const annonces = useData('/annonces')
  const { remises } = useOutletContext()
  const parId = new Map(annonces.data?.map((a) => [a.id, a]))
  const rendus = new Set(remises.data?.filter((r) => r.dateEffective).map((r) => r.annonceId))
  return (
    <>
      <Notice error={annonces.error} retry={annonces.reload} />
      {demandes.map((r) => {
        const a = parId.get(r.annonceId) || { id: r.annonceId, nom: r.objet, type: 'TROUVE' }
        const terminee = rendus.has(r.annonceId)
        return (
          <details className="envoyee" key={r.id}>
            <FicheEspace annonce={a} statut={r.statut} date={r.createdAt} depliable
              detail={r.statut === 'ACCEPTEE' && !terminee && <Link to="/restitutions">Voir le rendez-vous</Link>} />
            <Demande r={r} terminee={terminee} />
          </details>
        )
      })}
    </>
  )
}

export default function MesDemandes() {
  const source = useData('/me/reclamations', true)
  const { state } = useLocation()
  return (
    <>
      <Notice ok={state?.ok} />
      <Data source={source}>
        {(liste) => liste.length ? <ListeEnvoyees demandes={liste} /> : <Vide>Aucune demande envoyée.</Vide>}
      </Data>
    </>
  )
}
