import { useState, useEffect, useCallback, useRef } from 'react'
import { read } from './http'
export const zone = 'Africa/Casablanca'
export const date = (s, heure = false) =>
  s
    ? new Intl.DateTimeFormat('fr-FR', {
        timeZone: zone,
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(heure ? { hour: '2-digit', minute: '2-digit' } : {}),
      }).format(new Date(s))
    : ''
export const aujourdHui = () => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date())
const horloge = new Intl.DateTimeFormat('sv-SE', {
  timeZone: zone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export function instant(s) {
  const cible = Date.parse(s + 'Z')
  let t = cible
  for (let i = 0; i < 3; i++) t += cible - Date.parse(horloge.format(t).replace(' ', 'T') + 'Z')
  if (horloge.format(t).replace(' ', 'T') !== s)
    throw new Error('Cette heure n’existe pas au Maroc. Choisissez un autre horaire.')
  return new Date(t).toISOString()
}
export function useData(path, auto = false) {
  const [value, set] = useState({})
  const [seq, change] = useState(0)
  const reload = useCallback(() => change((x) => x + 1), [])
  useEffect(() => {
    let live = true
    let latest = 0
    const load = () => {
      const request = ++latest
      read(path)
        .then((data) => {
          if (live && request === latest) set({ data, path, updatedAt: Date.now() })
        })
        .catch((error) => {
          if (!live || request !== latest) return
          const temporary = !error.response || error.response.status >= 500
          set((previous) => temporary && previous.path === path
            ? { ...previous, error }
            : { error, path })
        })
    }
    const refresh = () => {
      if (!document.hidden) load()
    }
    load()
    const timer = auto ? setInterval(refresh, 30000) : null
    if (auto) window.addEventListener('focus', refresh)
    return () => {
      live = false
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [path, seq, auto])
  return { reload, ...(value.path === path ? value : {}) }
}
export function useEnvoi() {
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  function corriger(nom) {
    if (!error?.fields?.[nom]) return
    const fields = { ...error.fields }
    delete fields[nom]
    setError(Object.keys(fields).length ? { message: error.message, fields } : null)
  }
  async function send(action) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (e) {
      setError(e)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return { busy, error, send, corriger }
}
