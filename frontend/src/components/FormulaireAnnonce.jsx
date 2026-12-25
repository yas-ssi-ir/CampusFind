import { useNavigate } from 'react-router-dom'
import { ShieldCheck, ArrowRight } from 'lucide-react'
import { aujourdHui, useEnvoi } from '../services/outils'
import http from '../services/http'
import Choix from './Choix'
import DepotFichier from './DepotFichier'
import { Retour, Entete, Champ, Notice } from './Ui'
export default function FormulaireAnnonce({ trouve }) {
  const navigate = useNavigate()
  const { busy, error, send } = useEnvoi()
  function submit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    form.set('type', trouve ? 'TROUVE' : 'PERDU')
    send(async () => {
      const { data } = await http.post('/annonces', form)
      navigate('/annonces/' + data.id, { replace: true, state: { ok: 'Votre annonce est publiée.' } })
    })
  }
  return (
    <section className="taille">
      <Retour />
      <Entete
        rubrique="Nouvelle annonce"
        titre={trouve ? 'J’ai trouvé un objet' : 'J’ai perdu un objet'}
        texte="Renseignez tous les champs obligatoires. La photo est facultative."
      />
      <form className="panel duo" onSubmit={submit}>
        <Champ label="Nom de l’objet" name="nom" error={error}>
          <input required maxLength={100} placeholder="Ex. Gourde bleue" />
        </Champ>
        <Champ label="Catégorie" name="categorieId" error={error}>
          <Choix required source="/categories" />
        </Champ>
        <Champ label={trouve ? 'Lieu de découverte' : 'Dernier lieu connu'} name="lieuId" error={error}>
          <Choix required source="/lieux" />
        </Champ>
        <Champ label={trouve ? 'Date de découverte' : 'Date de perte'} name="dateEvenement" error={error}>
          <input required type="date" max={aujourdHui()} />
        </Champ>
        <Champ wide label="Description" name="description" error={error}>
          <textarea rows={4} required maxLength={1500} placeholder="Couleur, matière, circonstances…" />
        </Champ>
        <DepotFichier error={error} />
        <div className="conseil wide">
          <ShieldCheck />
          Gardez un détail secret pour vérifier l’identité du propriétaire. Évitez les coordonnées et les
          documents lisibles.
        </div>
        <div className="wide">
          <Notice error={error} />
          <button disabled={busy} className="btn primary">
            {busy ? 'Publication…' : 'Publier l’annonce'}
            <ArrowRight />
          </button>
        </div>
      </form>
    </section>
  )
}
