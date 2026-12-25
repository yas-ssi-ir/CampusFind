import { useLocation } from 'react-router-dom'
import { useData } from '../services/outils'
import { Data, Vide, Notice } from '../components/Ui'
import Demande from '../components/Demande'
export default function MesDemandes() {
  const source = useData('/me/reclamations', true)
  const { state } = useLocation()
  return (
    <>
      <Notice ok={state?.ok} />
      <Data source={source}>
        {(liste) =>
          liste.length ? (
            <div className="cartes deux">
              {liste.map((r) => (
                <Demande key={r.id} r={r} />
              ))}
            </div>
          ) : (
            <Vide>Aucune demande envoyée.</Vide>
          )
        }
      </Data>
    </>
  )
}
