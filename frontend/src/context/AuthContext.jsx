import { createContext, useState, useContext, useEffect } from 'react'
import http, { read, refreshToken } from '../services/http'

const Session = createContext(null)
export function useAuth() {
  return useContext(Session)
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [expired, setExpired] = useState(false)
  useEffect(() => {
    let live = true
    function end() {
      setUser(null)
      setExpired(true)
    }
    window.addEventListener('session-expiree', end)
    refreshToken()
      .then((r) => (r.connecte ? read('/auth/me') : null))
      .then((profil) => {
        if (live) setUser(profil)
      })
      .catch(() => {
        if (live) setUser(null)
      })
    return () => {
      live = false
      window.removeEventListener('session-expiree', end)
    }
  }, [])
  async function login(form) {
    await refreshToken()
    await http.post('/auth/login', new URLSearchParams(form))
    await refreshToken()
    setExpired(false)
    setUser(await read('/auth/me'))
  }
  async function logout() {
    await http.post('/auth/logout')
    setUser(null)
    setExpired(false)
    await refreshToken()
  }
  return <Session.Provider value={{ user, login, logout, expired }}>{children}</Session.Provider>
}
