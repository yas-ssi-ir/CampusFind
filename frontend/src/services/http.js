import axios from 'axios'
const http = axios.create({ baseURL: '/api', timeout: 20000 })
let csrf = null
let generation = 0

export function forgetSession() {
  generation++
  csrf = null
}

export async function refreshToken(activity = false) {
  const { data, headers } = await http.get('/auth/csrf', {
    headers: activity ? { 'X-Campus-Activite': '1' } : {},
  })
  csrf = data
  return { ...data, remaining: Number(headers['x-campus-reste-ms']) }
}

http.interceptors.request.use(async (config) => {
  config.generation = generation
  if (!['get', 'head', 'options'].includes(config.method)) {
    if (!csrf) await refreshToken()
    if (config.generation !== generation) throw new axios.CanceledError()
    config.headers[csrf.headerName] = csrf.token
    config.headers['X-Campus-Activite'] = '1'
  }
  return config
})

http.interceptors.response.use(
  (res) => {
    if (res.config.generation !== generation) throw new axios.CanceledError()
    return res
  },
  (err) => {
    if (err.config && err.config.generation !== generation) return Promise.reject(new axios.CanceledError())
    const status = err.response?.status
    const api = err.response?.data
    if (api?.code === 'CSRF' || (status === 401 && err.config?.url !== '/auth/login')) {
      forgetSession()
      window.dispatchEvent(new Event('session-expiree'))
    }
    err.message =
      api?.message ||
      (!status && ['post', 'patch'].includes(err.config?.method)
        ? 'Envoi non confirmé. Vérifiez le résultat avant de réessayer.'
        : status === 413
        ? 'Fichier trop volumineux.'
        : 'Serveur indisponible. Vérifiez votre connexion et réessayez.')
    err.fields = api?.champs || {}
    return Promise.reject(err)
  },
)
export default http
export const read = (path, params) => http.get(path, { params }).then((r) => r.data)
