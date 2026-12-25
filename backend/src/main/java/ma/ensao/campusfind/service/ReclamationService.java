package ma.ensao.campusfind.service;

import static ma.ensao.campusfind.exception.Probleme.*;

import java.util.*;
import ma.ensao.campusfind.dto.Contrat.*;
import ma.ensao.campusfind.entity.*;
import ma.ensao.campusfind.repository.*;
import ma.ensao.campusfind.security.Membre;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
@Transactional(readOnly = true)
public class ReclamationService {

  private final ReclamationRepository demandes;
  private final AnnonceRepository annonces;
  private final Membre membre;
  private final FichierService fichiers;

  public ReclamationService(
    ReclamationRepository demandes,
    AnnonceRepository annonces,
    Membre membre,
    FichierService fichiers
  ) {
    this.demandes = demandes;
    this.annonces = annonces;
    this.membre = membre;
    this.fichiers = fichiers;
  }

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public Numero deposer(long id, Depot d) {
    var a = annonces.verrouiller(id).orElseThrow(() -> absent());
    var moi = membre.actuel();
    if (moi.id.equals(a.auteur.id)) throw interdit();
    if (!a.disponible() || demandes.existsByAnnonceIdAndDemandeurId(id, moi.id)) throw conflit();
    var r = new Reclamation();
    r.annonce = a;
    r.demandeur = moi;
    r.message = d.message().strip();
    r.justification = d.justification().strip();
    r.statut = "EN_ATTENTE";
    r.createdAt = Heure.utc();
    r.preuvePath = fichiers.deposer(d.preuve(), true);
    return new Numero(demandes.save(r).id);
  }

  public List<Demande> liste(boolean recues) {
    long moi = membre.actuel().id;
    return (
      recues ? demandes.findByAnnonceAuteurIdOrderByIdDesc(moi) : demandes.findByDemandeurIdOrderByIdDesc(moi)
    )
      .stream()
      .map(Demande::de)
      .toList();
  }

  public ResponseEntity<FileSystemResource> preuve(long id) {
    Reclamation r = demandes.findById(id).orElseThrow(() -> absent());
    long moi = membre.actuel().id;
    if (r.annonce.auteur.id != moi && r.demandeur.id != moi) throw interdit();
    return fichiers.ouvrir(r.preuvePath, true);
  }
}
