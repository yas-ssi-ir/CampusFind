import { Search } from 'lucide-react'
export default function BarreRecherche({ q }) {
  return (
    <div className="cherche">
      <Search />
      <input
        aria-label="Rechercher un objet"
        type="search"
        name="q"
        defaultValue={q || ''}
        placeholder="Objet, mot-clé, lieu…"
      />
      <button className="btn primary compact" type="submit">
        Rechercher
      </button>
    </div>
  )
}
