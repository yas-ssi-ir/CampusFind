import { useState } from 'react'
import { PackageOpen } from 'lucide-react'

export default function Photo({ a, compacte = false }) {
  const [broken, set] = useState(false)
  return a.photo && !broken ? (
    <img className="photo" alt={a.nom} src={a.photo} onError={() => set(true)} />
  ) : (
    <span className="sansphoto">
      <PackageOpen size={50} strokeWidth={1.4} />
      {!compacte && 'Photo indisponible'}
    </span>
  )
}
