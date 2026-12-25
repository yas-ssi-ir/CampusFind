package ma.ensao.campusfind.service;

import static ma.ensao.campusfind.exception.Probleme.*;

import ma.ensao.campusfind.dto.Contrat.*;
import ma.ensao.campusfind.entity.*;
import ma.ensao.campusfind.repository.*;
import ma.ensao.campusfind.security.Membre;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
public class DecisionService {

  private final ReclamationRepository demandes;
  private final AnnonceRepository annonces;
  private final RestitutionRepository remises;
  private final Membre membre;

  public DecisionService(
    ReclamationRepository demandes,
    AnnonceRepository annonces,
    RestitutionRepository remises,
    Membre membre
  ) {
    this.demandes = demandes;
    this.annonces = annonces;
    this.remises = remises;
    this.membre = membre;
  }

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public Resultat decider(long id, Decision choix) {
    // Projection scalaire pour ne mettre aucune demande en cache avant le verrou.
    long objet = demandes.objet(id).orElseThrow(() -> absent());
    var a = annonces.verrouiller(objet).orElseThrow(() -> absent());
    var retenue = demandes.findById(id).orElseThrow(() -> absent());
    if (!a.auteur.id.equals(membre.actuel().id)) throw interdit();
    if (
      !retenue.annonce.id.equals(a.id) || !a.disponible() || !"EN_ATTENTE".equals(retenue.statut)
    ) throw conflit();
    var maintenant = Heure.utc();
    if ("REFUSER".equals(choix.decision())) {
      retenue.statut = "REFUSEE";
      retenue.dateDecision = maintenant;
      return new Resultat(retenue.statut, null);
    }
    if (!"ACCEPTER".equals(choix.decision())) throw invalide("decision", "Décision inconnue.");
    for (var r : demandes.findByAnnonceIdAndStatut(objet, "EN_ATTENTE")) {
      r.statut = r.id == id ? "ACCEPTEE" : "REFUSEE";
      r.dateDecision = maintenant;
    }
    a.statut = "RESERVE";
    demandes.flush();
    var remise = new Restitution();
    remise.reclamation = retenue;
    remise.statut = "A_PLANIFIER";
    return new Resultat(retenue.statut, remises.save(remise).id);
  }
}
