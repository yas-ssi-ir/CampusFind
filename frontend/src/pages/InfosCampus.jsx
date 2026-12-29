import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, Fingerprint, GraduationCap, Handshake, Search, ShieldCheck } from 'lucide-react'
import campus from '../assets/infos-campus.svg'
import { SourceConsigne } from '../components/Consignes'
import Declarations from '../components/Declarations'
import { Data } from '../components/Ui'
import { useData } from '../services/outils'

// Les trois consignes initiales sont identifiées par leur clé dans le référentiel.
const rubriques = {
  1: { titre: 'Quels détails garder privés ?', icone: ShieldCheck },
  2: {
    titre: 'Comment réclamer un objet ?', icone: Fingerprint,
    lien: '/annonces?type=TROUVE', action: 'Voir les objets trouvés',
  },
  3: { titre: 'Où et quand faire la remise ?', icone: Handshake, lien: '/restitutions', action: 'Mes rendez-vous' },
}

function Question({ id, titre, icone: Icone, lien, action, ouverte, changer, children }) {
  const panneau = 'reponse-' + id
  return (
    <div className="question-campus">
      <h3>
        <button type="button" aria-expanded={ouverte} aria-controls={panneau}
          onClick={() => changer(ouverte ? null : id)}>
          <span><Icone aria-hidden="true" /></span>
          {titre}
          <ChevronDown aria-hidden="true" />
        </button>
      </h3>
      <div className="reponse-campus" id={panneau} hidden={!ouverte}>
        {children}
        {lien && <Link to={lien}>{action}<ArrowRight aria-hidden="true" /></Link>}
      </div>
    </div>
  )
}

export default function InfosCampus() {
  const source = useData('/campus')
  const [ouverte, changer] = useState('perte')
  return (
    <div className="cadre-site">
      <div className="vie-campus">
        <div className="bandeau-campus">
          <div>
            <div className="ecole"><GraduationCap aria-hidden="true" />ENSA d’Oujda</div>
            <h1>Infos campus</h1>
            <p>Les bons réflexes pour retrouver ou rendre un objet.</p>
          </div>
          <img alt="" src={campus} />
        </div>
        <Declarations />
        <section className="faq">
          <h2>Questions fréquentes</h2>
          <div className="questions">
            <Question id="perte" titre="J’ai perdu un objet, que faire ?" icone={Search} lien="/annonces"
              action="Voir les annonces" ouverte={ouverte === 'perte'} changer={changer}>
              <p>Cherchez son nom dans les annonces et filtrez par lieu ou par date. Si vous ne le trouvez pas, déclarez la perte.</p>
            </Question>
            <Data source={source}>
              {(lignes) => lignes.map((ligne) => (
                <Question key={ligne.id} id={ligne.id} titre={ligne.titre} icone={ShieldCheck}
                  {...rubriques[ligne.id]} ouverte={ouverte === ligne.id} changer={changer}>
                  {ligne.id === 2 && <p>Ouvrez la fiche de l’objet trouvé et choisissez « Réclamer cet objet ».</p>}
                  {ligne.id === 3 && <p>Après acceptation de la demande, l’auteur propose un rendez-vous.</p>}
                  <p>{ligne.consignes}</p>
                  {ligne.id === 2 && <p>Seuls vous et l’auteur pouvez consulter votre demande et son justificatif.</p>}
                  {ligne.id === 3 && <p>Les lieux de la démonstration sont fictifs. Vérifiez les modalités de dépôt auprès de votre établissement.</p>}
                  <SourceConsigne ligne={ligne} />
                </Question>
              ))}
            </Data>
          </div>
        </section>
      </div>
    </div>
  )
}
