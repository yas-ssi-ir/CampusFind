import { RefreshCw, Layers, Search, PackageCheck, HandHeart, Clock3 } from 'lucide-react'
import { useData } from '../services/outils'
import { Entete, Data, Vide } from '../components/Ui'
function Repartition({ titre, items, total }) {
  return (
    <section className="panel graphe">
      <h2>{titre}</h2>
      {!total ? (
        <Vide>Aucune annonce.</Vide>
      ) : (
        items.map((item) => (
          <div className="mesure" key={item.nom}>
            <div className="ligne">
              <span>{item.nom}</span>
              <strong>{item.effectif}</strong>
            </div>
            <progress aria-label={item.nom} value={item.effectif} max={total} />
          </div>
        ))
      )}
    </section>
  )
}
export default function Statistiques() {
  const source = useData('/statistiques', true)
  return (
    <>
      <Entete
        rubrique="Statistiques"
        titre="Tableau de bord"
        texte="Toutes les annonces du campus, historique compris."
      >
        <button className="btn blanc" onClick={source.reload}>
          <RefreshCw />
          Actualiser
        </button>
      </Entete>
      <Data source={source}>
        {(s) => (
          <div className="stats">
            <div className="chiffres">
              {[
                ['Annonces', s.total, Layers],
                ['Objets perdus', s.perdus, Search],
                ['Objets trouvés', s.trouves, PackageCheck],
                ['Objets restitués', s.restitues, HandHeart],
                ['Demandes en attente', s.enAttente, Clock3],
              ].map(([t, n, Icon]) => (
                <div className="panel" key={t}>
                  <div className="pict">
                    <Icon />
                  </div>
                  <strong>{n}</strong>
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <div className="ventilation">
              <section className="panel taux">
                <h2>Taux de restitution</h2>
                <div className="ring" style={{ '--portion': (s.taux || 0) + '%' }}>
                  <strong>
                    {s.taux === null ? 'Non applicable' : s.taux.toLocaleString('fr-FR') + ' %'}
                  </strong>
                </div>
                <p>
                  {s.restitues} sur {s.trouves} objets trouvés
                </p>
              </section>
              <Repartition titre="Par catégorie" items={s.categories} total={s.total} />
              <Repartition titre="Par lieu" items={s.lieux} total={s.total} />
            </div>
          </div>
        )}
      </Data>
    </>
  )
}
