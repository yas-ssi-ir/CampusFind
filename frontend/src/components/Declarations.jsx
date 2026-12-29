import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import casque from '../assets/casque.png'
import cles from '../assets/cles.png'

export default function Declarations() {
  return (
    <div className="declarations">
      <Link to="/declarer/perdu">
        <strong>J’ai perdu</strong>
        <span>Déclarer une perte <ArrowUpRight aria-hidden="true" /></span>
        <img alt="" width="224" height="190" src={casque} />
      </Link>
      <Link to="/declarer/trouve">
        <strong>J’ai trouvé</strong>
        <span>Publier une trouvaille <ArrowUpRight aria-hidden="true" /></span>
        <img alt="" width="211" height="190" src={cles} />
      </Link>
    </div>
  )
}
