import { RotateCcw } from 'lucide-react'
import { statuts } from './Ui'
import Choix from './Choix'
import BarreRecherche from './BarreRecherche'
export default function FiltresAnnonces({ params, update }) {
  function submit(e) {
    e.preventDefault()
    const filtres = {}
    for (let [cle, val] of new FormData(e.currentTarget)) {
      val = val.trim().replace(/\s+/g, ' ')
      if (val) filtres[cle] = val
    }
    update(filtres)
  }
  return (
    <form onSubmit={submit} className="panel filtres">
      <BarreRecherche q={params.get('q')} />
      <div className="filtres-ligne">
        <label>
          Type
          <select name="type" defaultValue={params.get('type') || ''}>
            <option value="">Tous</option>
            <option value="TROUVE">Trouvé</option>
            <option value="PERDU">Perdu</option>
          </select>
        </label>
        <label>
          Catégorie
          <Choix
            source="/categories"
            name="categorieId"
            empty="Toutes"
            defaultValue={params.get('categorieId') || ''}
          />
        </label>
        <label>
          Lieu
          <Choix source="/lieux" name="lieuId" empty="Tous" defaultValue={params.get('lieuId') || ''} />
        </label>
        <label>
          Date de l’événement
          <input type="date" name="date" defaultValue={params.get('date') || ''} />
        </label>
        <label>
          Statut
          <select name="statut" defaultValue={params.get('statut') || ''}>
            <option value="">Tous</option>
            {['EN_RECHERCHE', 'DISPONIBLE', 'RESERVE', 'RESTITUE'].map((v) => (
              <option key={v} value={v}>
                {statuts[v]}
              </option>
            ))}
          </select>
        </label>
        <button type="reset" className="link" onClick={() => update({})}>
          <RotateCcw size={16} />
          Réinitialiser
        </button>
      </div>
    </form>
  )
}
