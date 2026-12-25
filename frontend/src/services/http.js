import axios from 'axios'
const http = axios.create({ baseURL: '/api', timeout: 20000 })
let csrf = null
export async function refreshToken() {
  csrf = null
  const { data } = await http.get('/auth/csrf')
  csrf = data
  return data
}
http.interceptors.request.use(async (config) => {
  if (!['get', 'head', 'options'].includes(config.method)) {
    if (!csrf) await refreshToken()
    config.headers[csrf.headerName] = csrf.token
  }
  return config
})
http.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status
    if (status === 403) csrf = null
    if ((status === 401 || err.response?.data?.code === 'CSRF') && !err.config?.url?.startsWith('/auth/')) {
      csrf = null
      window.dispatchEvent(new Event('session-expiree'))
    }
    const api = err.response?.data
    err.message =
      api?.message ||
      (status === 413
        ? 'Fichier trop volumineux.'
        : 'Serveur indisponible. Vérifiez votre connexion et réessayez.')
    err.fields = api?.champs || {}
    return Promise.reject(err)
  },
)
export default http
export const read = (path, params) => http.get(path, { params }).then((r) => r.data)
