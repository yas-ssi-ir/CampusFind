import { useNavigate } from 'react-router-dom'
import { AlignLeft, ArrowRight, CalendarDays, MapPin, Package, Shapes } from 'lucide-react'
import { aujourdHui, useEnvoi } from '../services/outils'
import http from '../services/http'
import Choix from './Choix'
import DepotFichier from './DepotFichier'
import { Retour, Champ } from './Ui'
import { BandeauFormulaire, Envoi, TexteCompte } from './Formulaire'

export default function FormulaireAnnonce({ trouve }) {
  const navigate = useNavigate()
  const { busy, error, send, corriger } = useEnvoi()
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
    <div className="cadre-site">
      <section className="formulaire-objet">
        <Retour />
        <BandeauFormulaire trouve={trouve} />
        <form onSubmit={submit} onInput={(e) => corriger(e.target.name)}>
          <Champ icone={Package} label="Nom de l’objet" name="nom" error={error}>
            <input required maxLength={100} placeholder={trouve ? 'Ex. Trousseau de clés' : 'Ex. Casque audio violet'} />
          </Champ>
          <Champ icone={Shapes} label="Catégorie" name="categorieId" error={error}>
            <Choix required source="/categories" empty="Choisir une catégorie" />
          </Champ>
          <Champ icone={MapPin} label={trouve ? 'Lieu de découverte' : 'Dernier lieu connu'} name="lieuId" error={error}>
            <Choix required source="/lieux" empty="Choisir un lieu" />
          </Champ>
          <Champ icone={CalendarDays} label={trouve ? 'Date de découverte' : 'Date de perte'} name="dateEvenement" error={error}>
            <input required type="date" max={aujourdHui()} />
          </Champ>
          <Champ icone={AlignLeft} label="Description" name="description" error={error}>
            <TexteCompte
              maxLength={1500}
              placeholder={trouve
                ? 'Décrivez l’objet. Gardez un détail secret pour reconnaître son propriétaire…'
                : 'Précisez la couleur, la marque et les circonstances de la perte…'}
            />
          </Champ>
          <DepotFichier error={error} corriger={corriger} />
          <Envoi busy={busy} error={error}>
            Publier l’annonce <ArrowRight aria-hidden="true" />
          </Envoi>
        </form>
      </section>
    </div>
  )
}
