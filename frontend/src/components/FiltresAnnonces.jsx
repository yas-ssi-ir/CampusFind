import { ArrowRight, CalendarDays, CircleCheck, MapPin, RotateCcw, Shapes, X } from 'lucide-react'
import { Notice, statuts } from './Ui'

const champs = [
  ['categorieId', 'Catégorie', Shapes, 'Toutes les catégories'],
  ['lieuId', 'Lieu', MapPin, 'Tous les lieux'],
  ['date', 'Date de l’événement', CalendarDays],
  ['statut', 'Statut', CircleCheck, 'Tous les statuts'],
]
const etats = ['EN_RECHERCHE', 'DISPONIBLE', 'RESERVE', 'RESTITUE'].map((id) => ({ id, nom: statuts[id] }))

export function Types({ valeur = '', changer }) {
  return (
    <div className="types" role="group" aria-label="Type d’objet">
      {[['', 'Tous'], ['PERDU', 'Perdus'], ['TROUVE', 'Trouvés']].map(([code, nom]) => (
        <button type="button" key={code} aria-pressed={valeur === code} onClick={() => changer(code)}>
          {nom}
        </button>
      ))}
    </div>
  )
}

export function Criteres({ valeurs, listes, appliquer }) {
  if (!Object.values(valeurs).some(Boolean)) return null
  function retirer(cle, libelle, valeur) {
    return (
      <button key={cle} onClick={() => appliquer({ ...valeurs, [cle]: '' })}
        aria-label={'Retirer ' + libelle + ' « ' + valeur + ' »'}>
        {cle === 'q' ? '« ' + valeur + ' »' : valeur}<X aria-hidden="true" />
      </button>
    )
  }
  return (
    <div className="criteres">
      {valeurs.q && retirer('q', 'la recherche', valeurs.q)}
      {champs.map(([cle, titre]) => {
        const v = valeurs[cle]
        if (!v) return null
        const options = cle === 'statut' ? etats : listes[cle]?.data
        const texte = cle === 'date' ? v.split('-').reverse().join('/') : options?.find((o) => String(o.id) === v)?.nom
        return retirer(cle, titre, texte || titre)
      })}
      <button className="link" onClick={() => appliquer({})}>Tout effacer</button>
    </div>
  )
}

export default function FiltresAnnonces({ valeurs, changer, listes, source, fermer }) {
  const n = source.data?.length
  return (
    <section className="panneau-criteres" aria-label="Filtres des annonces">
      <div className="encadrement">
        <h2>Filtrer les annonces</h2>
        <button type="button" aria-label="Fermer les filtres" onClick={fermer}><X /></button>
      </div>
      <div className="type-objet">
        <strong>Type d’objet</strong>
        <Types valeur={valeurs.type} changer={(type) => changer({ ...valeurs, type })} />
      </div>
      <div className="champs-criteres">
        {champs.map(([cle, titre, Icon, vide]) => {
          const liste = listes[cle]
          const props = {
            name: cle, id: 'critere-' + cle, value: valeurs[cle] || '',
            onChange: (e) => changer({ ...valeurs, [cle]: e.target.value }),
          }
          return (
            <div key={cle}>
              <label htmlFor={props.id}><Icon aria-hidden="true" />{titre}</label>
              {cle === 'date' ? <input type="date" {...props} /> : (
                <select {...props} disabled={!!liste && !liste.data}>
                  <option value="">{vide}</option>
                  {(cle === 'statut' ? etats : liste.data || []).map((o) => (
                    <option key={o.id} value={o.id}>{o.nom}</option>
                  ))}
                </select>
              )}
              {liste && <Notice error={liste.error} retry={liste.reload} />}
            </div>
          )
        })}
      </div>
      <Notice error={source.error} retry={source.reload} />
      <div className="appliquer">
        <button type="button" className="link" onClick={() => changer({})}>
          <RotateCcw aria-hidden="true" />Réinitialiser
        </button>
        <button className="bouton-bleu" type="submit" aria-live="polite">
          {n == null ? 'Voir les résultats' : 'Voir ' + n + ' résultat' + (n > 1 ? 's' : '')}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
