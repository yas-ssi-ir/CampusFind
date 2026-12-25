import { useSearchParams } from 'react-router-dom'
import { useData } from '../services/outils'
import { Data, Vide } from '../components/Ui'
import Espace from '../components/Espace'
import CarteAnnonce from '../components/CarteAnnonce'
import MesDemandes from './MesDemandes'
function Liste({ historique }) {
  const source = useData('/me/annonces', true)
  return (
    <Data source={source}>
      {(liste) => {
        const lignes = liste.filter((a) => !historique || a.statut === 'RESTITUE')
        return lignes.length ? (
          <div className="cartes">
            {lignes.map((a) => (
              <CarteAnnonce a={a} key={a.id} />
            ))}
          </div>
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
  return (
    <>
      <Espace />
      {vue === 'demandes' ? <MesDemandes /> : <Liste historique={vue === 'historique'} />}
    </>
  )
}
