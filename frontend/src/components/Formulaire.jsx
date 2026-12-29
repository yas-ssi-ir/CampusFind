import { useState } from 'react'
import { GraduationCap, LockKeyhole, MapPin, ShieldCheck } from 'lucide-react'
import casque from '../assets/casque.png'
import cles from '../assets/cles.png'
import { zone } from '../services/outils'
import Photo from './Photo'
import { Notice } from './Ui'

const dateCourte = new Intl.DateTimeFormat('fr-FR', { timeZone: zone, day: 'numeric', month: 'short' })

export function BandeauFormulaire({ trouve, annonce }) {
  const titre = annonce ? 'Réclamer cet objet' : trouve ? 'J’ai trouvé un objet' : 'J’ai perdu un objet'
  return (
    <div className={'bandeau-formulaire' + (trouve ? ' trouvaille' : '')}>
      <div className="intitule">
        <div className="rubrique">
          {annonce
            ? <><LockKeyhole aria-hidden="true" />Réclamation privée</>
            : <><GraduationCap aria-hidden="true" />ENSA d’Oujda</>}
        </div>
        <h1>{titre}</h1>
        {annonce && (
          <p>
            <strong>{annonce.nom}</strong>
            <span>
              <MapPin aria-hidden="true" />{annonce.lieu}
              {annonce.dateEvenement && <> · {dateCourte.format(new Date(annonce.dateEvenement))}</>}
            </span>
          </p>
        )}
      </div>
      <svg className="boucle" aria-hidden="true" viewBox="0 0 200 90" fill="none">
        <path d="M1 74 C44 84,110 43,82 21 S31 76,119 48 Q163 34 195 5"
          stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="5 6" />
        <path fill="currentColor" d="M33 10q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11M146 52q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8" />
      </svg>
      {annonce
        ? <span className="photo-reclamee" aria-hidden="true"><Photo a={annonce} compacte /></span>
        : <img alt="" src={trouve ? cles : casque} />}
    </div>
  )
}

export function TexteCompte({ maxLength, ...props }) {
  const [longueur, setLongueur] = useState(0)
  return (
    <div className="texte-compte">
      <textarea {...props} required maxLength={maxLength} onChange={(e) => setLongueur(e.target.value.length)} />
      <span aria-hidden="true">{longueur} / {maxLength}</span>
    </div>
  )
}

export function Envoi({ prive = false, busy, error, children }) {
  return (
    <div className="wide">
      <Notice error={error} />
      <div className="envoi">
        <p>
          {prive ? <LockKeyhole aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
          {prive
            ? 'Seuls vous et l’auteur de l’annonce pouvez voir cette demande et son justificatif.'
            : 'Les membres verront l’annonce. Évitez les coordonnées personnelles et les documents lisibles.'}
        </p>
        <button type="submit" className="bouton-bleu" disabled={busy}>
          {busy ? (prive ? 'Envoi…' : 'Publication…') : children}
        </button>
      </div>
    </div>
  )
}
