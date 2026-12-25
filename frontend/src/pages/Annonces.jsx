import { Link, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useData } from '../services/outils'
import { Entete, Data, Vide } from '../components/Ui'
import FiltresAnnonces from '../components/FiltresAnnonces'
import CarteAnnonce from '../components/CarteAnnonce'
export default function Annonces() {
  const [params, update] = useSearchParams()
  const source = useData('/annonces?' + params.toString(), true)
  return (
    <>
      <Entete rubrique="Vie du campus" titre="Les annonces">
        <Link className="btn blanc" to="/declarer/trouve">
          <Plus />
          Objet trouvé
        </Link>
      </Entete>
      <FiltresAnnonces key={params.toString()} params={params} update={update} />
      <Data source={source}>
        {(liste) => (
          <section>
            <div className="ligne">
              <h2>
                {liste.length} annonce{liste.length !== 1 ? 's' : ''}
              </h2>
              <small>Plus récentes d’abord</small>
            </div>
            {liste.length ? (
              <div className="cartes">
                {liste.map((a) => (
                  <CarteAnnonce key={a.id} a={a} />
                ))}
              </div>
            ) : (
              <Vide>
                {params.size ? 'Aucun résultat pour ces critères.' : 'Aucune annonce pour le moment.'}
              </Vide>
            )}
          </section>
        )}
      </Data>
    </>
  )
}
