import { useEffect, useState } from 'react'
import { read } from '../services/http'
export default function Choix({ source, empty = 'Choisir', ...props }) {
  const [items, setItems] = useState([])
  const [err, setErr] = useState('')
  const [seq, setSeq] = useState(0)
  useEffect(() => {
    let active = true
    read(source)
      .then((v) => {
        if (active) {
          setItems(v)
          setErr('')
        }
      })
      .catch((e) => {
        if (active) setErr(e.message)
      })
    return () => {
      active = false
    }
  }, [source, seq])
  return (
    <>
      <select key={items.length} {...props}>
        <option value="">{empty}</option>
        {items.map((v) => (
          <option key={v.id} value={v.id}>
            {v.nom}
          </option>
        ))}
      </select>
      {err && (
        <span role="alert">
          {err}{' '}
          <button type="button" className="link" onClick={() => setSeq(seq + 1)}>
            Réessayer
          </button>
        </span>
      )}
    </>
  )
}
