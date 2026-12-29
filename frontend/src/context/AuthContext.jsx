import { createContext, useState, useContext, useEffect, useRef, useCallback, Fragment } from 'react'
import http, { forgetSession, refreshToken } from '../services/http'
import { Notice } from '../components/Ui'

const Session = createContext(null)
const signal = 'campusfind.session'
export function useAuth() {
  return useContext(Session)
}

// Seul un signal de changement circule. Le serveur fournit toujours l’identité.
function notify(action) {
  try {
    localStorage.setItem(signal, action + ':' + crypto.randomUUID())
  } catch {
    // Stockage désactivé : la vérification au retour reste active.
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [expired, setExpired] = useState(false)
  const [failure, setFailure] = useState(null)
  const revision = useRef(0)
  const deadline = useRef()
  const expiresAt = useRef(0)
  const changing = useRef(false)
  const identity = useRef(null)

  const cancelChecks = useCallback(() => {
    revision.current++
    clearTimeout(deadline.current)
  }, [])

  const clear = useCallback((expired) => {
    cancelChecks()
    forgetSession()
    identity.current = null
    setUser(null)
    setFailure(null)
    setExpired(expired)
  }, [cancelChecks])

  const check = useCallback(async function verify(activity = false) {
    const current = ++revision.current
    try {
      const token = await refreshToken(activity)
      if (current !== revision.current) return
      if (!token.connecte) {
        if (identity.current !== null) clear(true)
        else {
          setFailure(null)
          setUser(null)
        }
        return
      }
      const { data } = await http.get('/auth/me')
      if (current !== revision.current) return
      clearTimeout(deadline.current)
      const remaining = token.remaining > 0 ? token.remaining : 60000
      expiresAt.current = Date.now() + remaining
      deadline.current = setTimeout(() => verify(), remaining)
      identity.current = data.id
      setExpired(false)
      setFailure(null)
      setUser(data)
    } catch (error) {
      if (current === revision.current) {
        // Garder les champs montés mais inaccessibles tant que l'identité est incertaine.
        if (identity.current !== null && Date.now() >= expiresAt.current) clear(true)
        setFailure(error)
      }
    }
  }, [clear])

  useEffect(() => {
    let last = Date.now()
    function active() {
      if (!changing.current && identity.current !== null && Date.now() - last >= 60000) {
        last = Date.now()
        check(true)
      }
    }
    function resume() {
      if (!document.hidden && !changing.current) check()
    }
    function sync(e) {
      if (e.key !== signal) return
      clear(false)
      if (e.newValue?.startsWith('login:')) check()
    }
    function end() {
      clear(true)
    }
    function restored(e) {
      if (e.persisted) resume()
    }
    window.addEventListener('storage', sync)
    window.addEventListener('session-expiree', end)
    window.addEventListener('focus', resume)
    window.addEventListener('online', resume)
    window.addEventListener('pageshow', restored)
    document.addEventListener('visibilitychange', resume)
    document.addEventListener('pointerdown', active)
    document.addEventListener('keydown', active)
    check()
    return () => {
      cancelChecks()
      window.removeEventListener('storage', sync)
      window.removeEventListener('session-expiree', end)
      window.removeEventListener('focus', resume)
      window.removeEventListener('online', resume)
      window.removeEventListener('pageshow', restored)
      document.removeEventListener('visibilitychange', resume)
      document.removeEventListener('pointerdown', active)
      document.removeEventListener('keydown', active)
    }
  }, [check, clear, cancelChecks])

  async function login(form) {
    changing.current = true
    revision.current++
    try {
      await refreshToken()
      await http.post('/auth/login', new URLSearchParams(form))
      forgetSession()
      notify('login')
      await check()
    } finally {
      changing.current = false
    }
  }

  async function logout() {
    changing.current = true
    try {
      await http.post('/auth/logout')
      clear(false)
      notify('logout')
    } finally {
      changing.current = false
    }
  }

  return (
    <Session.Provider value={{ user, login, logout, expired }}>
      {failure && <Notice error={failure} retry={() => check()} />}
      <div style={{ display: failure ? 'none' : 'contents' }} inert={!!failure}>
        <Fragment key={user?.id ?? 'public'}>{children}</Fragment>
      </div>
    </Session.Provider>
  )
}
