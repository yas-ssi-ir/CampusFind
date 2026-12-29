import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight, Check, ChevronRight, Clock3, GraduationCap, Handshake, Layers, MapPin,
  PackageCheck, RefreshCw, Search, Shapes,
} from 'lucide-react'
import { useData, zone } from '../services/outils'
import { Data, Notice, Vide } from '../components/Ui'

const heure = new Intl.DateTimeFormat('fr-FR', { timeZone: zone, timeStyle: 'medium' })

function Repartition({ titre, items, total, icone: Icone, filtre, source }) {
  // Les agrégats portent le nom, les filtres de la liste utilisent l’identifiant.
  const ids = new Map((source.data || []).map(({ nom, id }) => [nom, id]))
  return (
    <section className="graphe">
      <h3><Icone aria-hidden="true" />{titre}</h3>
      <Notice error={source.error} retry={source.reload} />
      {!total ? <Vide>Aucune annonce.</Vide> : items.map(({ nom, effectif }) => {
        const id = ids.get(nom)
        const contenu = (
          <>
            <span>{nom}<strong>{effectif}</strong>{id != null && <ChevronRight aria-hidden="true" />}</span>
            <progress aria-label={nom} value={effectif} max={total} />
          </>
        )
        return id == null
          ? <div key={nom} className="mesure">{contenu}</div>
          : <Link key={nom} className="mesure" to={'/annonces?' + new URLSearchParams({ [filtre]: id })}
              aria-label={'Voir ' + effectif + (effectif > 1 ? ' annonces' : ' annonce') + ' · ' + nom}>
              {contenu}
            </Link>
      })}
    </section>
  )
}

function Taux({ stats }) {
  const { taux, restitues, trouves } = stats
  return (
    <div className="taux">
      <div className="ring" style={{ '--portion': (taux ?? 0) + '%' }}>
        <strong className={taux == null ? 'sans-taux' : undefined}>
          {taux == null ? 'Non applicable' : taux.toLocaleString('fr-FR') + ' %'}
        </strong>
      </div>
      <div>
        <strong>Taux de restitution</strong>
        <p>{trouves ? restitues + ' sur ' + trouves + (trouves === 1 ? ' objet trouvé' : ' objets trouvés')
          : 'Aucun objet trouvé'}</p>
      </div>
    </div>
  )
}

function Chiffres({ stats }) {
  return (
    <div className="chiffres">
      {[
        ['Annonces', stats.total, Layers, ''],
        ['Objets perdus', stats.perdus, Search, '?type=PERDU'],
        ['Objets trouvés', stats.trouves, PackageCheck, '?type=TROUVE'],
        ['Objets restitués', stats.restitues, Handshake, '?statut=RESTITUE'],
      ].map(([titre, nombre, Icone, filtre]) => (
        <Link key={titre} to={'/annonces' + filtre}>
          <span><Icone aria-hidden="true" /></span>
          <strong>{nombre}</strong>
          <ArrowUpRight aria-hidden="true" />
          <b>{titre}</b>
        </Link>
      ))}
    </div>
  )
}

export default function Statistiques() {
  const source = useData('/statistiques', true)
  const categories = useData('/categories')
  const lieux = useData('/lieux')
  const [avant, setAvant] = useState(null)
  const actualise = avant != null && source.updatedAt > avant && !source.error
  function actualiser() {
    setAvant(source.updatedAt ?? 0)
    source.reload()
  }
  return (
    <div className="cadre-site">
      <div className="vie-campus">
        <div className="bandeau-campus bilan-campus">
          <div className="titre-bilan">
            <div className="ecole"><GraduationCap aria-hidden="true" />ENSA d’Oujda</div>
            <h1>Statistiques</h1>
            <div className="actualisation">
              <button type="button" onClick={actualiser}>
                {actualise ? <Check aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}Actualiser
              </button>
              {actualise && <span role="status">À jour à {heure.format(source.updatedAt)}</span>}
            </div>
          </div>
          {source.data && <Taux stats={source.data} />}
        </div>
        <Data source={source}>
          {(stats) => (
            <>
              <Chiffres stats={stats} />
              <div className="titre-repartition">
                <h2>Répartition des annonces</h2>
                <span>
                  <Clock3 aria-hidden="true" />
                  {stats.enAttente > 0
                    ? stats.enAttente + (stats.enAttente === 1 ? ' demande en attente' : ' demandes en attente')
                    : 'Aucune demande en attente'}
                </span>
              </div>
              <div className="ventilation">
                <Repartition titre="Par catégorie" items={stats.categories} total={stats.total}
                  icone={Shapes} filtre="categorieId" source={categories} />
                <Repartition titre="Par lieu" items={stats.lieux} total={stats.total}
                  icone={MapPin} filtre="lieuId" source={lieux} />
              </div>
            </>
          )}
        </Data>
      </div>
    </div>
  )
}
