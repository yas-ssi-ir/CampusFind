package ma.ensao.campusfind.service;

import static ma.ensao.campusfind.exception.Probleme.*;

import java.time.ZoneOffset;
import java.util.List;
import ma.ensao.campusfind.dto.Contrat.*;
import ma.ensao.campusfind.entity.*;
import ma.ensao.campusfind.repository.*;
import ma.ensao.campusfind.security.Membre;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class RestitutionService {

  private final RestitutionRepository remises;
  private final AnnonceRepository annonces;
  private final LieuRepository lieux;
  private final Membre membre;

  public RestitutionService(
    RestitutionRepository remises,
    AnnonceRepository annonces,
    LieuRepository lieux,
    Membre membre
  ) {
    this.remises = remises;
    this.annonces = annonces;
    this.lieux = lieux;
    this.membre = membre;
  }

  public List<Remise> liste() {
    long moi = membre.actuel().id;
    return remises
      .duMembre(moi)
      .stream()
      .map(r -> Remise.de(r, moi))
      .toList();
  }

  private Restitution autoriser(long id, String etat) {
    var objet = remises.objet(id).orElseThrow(() -> absent());
    var a = annonces.verrouiller(objet).orElseThrow(() -> absent());
    var r = remises.findById(id).orElseThrow(() -> absent());
    if (!a.auteur.id.equals(membre.actuel().id)) throw interdit();
    if (
      !a.id.equals(r.reclamation.annonce.id) ||
      !"ACCEPTEE".equals(r.reclamation.statut) ||
      !"RESERVE".equals(a.statut) ||
      !etat.equals(r.statut)
    ) throw conflit();
    return r;
  }

  public void planifier(long id, RendezVous rdv) {
    var r = autoriser(id, "A_PLANIFIER");
    var date = rdv.datePrevue().withOffsetSameInstant(ZoneOffset.UTC).toLocalDateTime();
    if (!date.isAfter(Heure.utc()) || date.getYear() > 9999) throw invalide(
      "datePrevue",
      "Choisissez un rendez-vous futur."
    );
    r.lieu = lieux.findById(rdv.lieuId()).orElseThrow(() -> invalide("lieuId", "Lieu inconnu."));
    r.datePrevue = date;
    r.statut = "PLANIFIEE";
  }

  public void confirmer(long id) {
    var r = autoriser(id, "PLANIFIEE");
    r.dateEffective = Heure.utc();
    r.statut = "TERMINEE";
    r.reclamation.annonce.statut = "RESTITUE";
  }
}
