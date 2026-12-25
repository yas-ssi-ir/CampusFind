import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Entete } from './Ui'
export default function Espace() {
  const { user } = useAuth()
  const { pathname, search } = useLocation()
  const onglets = [
    ['/mon-espace', 'Mes annonces'],
    ['/mon-espace?vue=demandes', 'Mes demandes'],
    ['/demandes-recues', 'Demandes reçues'],
    ['/restitutions', 'Rendez-vous'],
    ['/mon-espace?vue=historique', 'Historique'],
  ]
  return (
    <>
      <Entete
        rubrique="Mon espace"
        titre={'Bonjour, ' + user.nom.split(' ')[0]}
        texte="Suivez vos annonces et vos remises sur le campus."
      />
      <nav aria-label="Mon espace" className="onglets">
        {onglets.map(([url, t]) => (
          <Link aria-current={pathname + search === url ? 'page' : undefined} key={url} to={url}>
            {t}
          </Link>
        ))}
      </nav>
    </>
  )
}
