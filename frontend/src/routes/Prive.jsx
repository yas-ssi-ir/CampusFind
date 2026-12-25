import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Attente } from '../components/Ui'
export default function Prive() {
  const { user } = useAuth()
  const { pathname, search } = useLocation()
  if (user === undefined) return <Attente />
  return user ? <Outlet /> : <Navigate replace to="/connexion" state={{ retour: pathname + search }} />
}
