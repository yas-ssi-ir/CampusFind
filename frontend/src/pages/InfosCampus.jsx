import Consignes from '../components/Consignes'
import { Entete } from '../components/Ui'
export default function InfosCampus() {
  return (
    <>
      <Entete
        rubrique="Infos campus"
        titre="Récupérer un objet en sécurité"
        texte="Consignes générales pour la communauté de l’ENSA d’Oujda."
      />
      <Consignes />
      <p className="mt-4">
        Les lieux de la démonstration sont fictifs. Vérifiez les modalités de dépôt auprès de votre
        établissement.
      </p>
    </>
  )
}
