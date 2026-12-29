import { Search } from 'lucide-react'

export default function BarreRecherche(props) {
  return (
    <div className="recherche-express">
      <Search aria-hidden="true" />
      <input
        aria-label="Rechercher un objet"
        type="search"
        name="q"
        placeholder="Objet, lieu, mot-clé…"
        {...props}
      />
      <button className="bouton-bleu" type="submit" aria-label="Rechercher">
        <span>Rechercher</span>
        <Search aria-hidden="true" />
      </button>
    </div>
  )
}
