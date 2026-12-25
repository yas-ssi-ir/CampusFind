package ma.ensao.campusfind.service;

import static ma.ensao.campusfind.exception.Probleme.*;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.*;
import ma.ensao.campusfind.dto.Contrat.*;
import ma.ensao.campusfind.entity.*;
import ma.ensao.campusfind.repository.*;
import ma.ensao.campusfind.security.Membre;
import org.springframework.core.io.FileSystemResource;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AnnonceService {

  private final AnnonceRepository annonces;
  private final CategorieRepository categories;
  private final LieuRepository lieux;
  private final ReclamationRepository demandes;
  private final Membre membre;
  private final FichierService fichiers;

  public AnnonceService(
    AnnonceRepository annonces,
    CategorieRepository categories,
    LieuRepository lieux,
    ReclamationRepository demandes,
    Membre membre,
    FichierService fichiers
  ) {
    this.annonces = annonces;
    this.categories = categories;
    this.lieux = lieux;
    this.demandes = demandes;
    this.membre = membre;
    this.fichiers = fichiers;
  }

  @Transactional
  public Numero publier(Publication p) {
    if (p.dateEvenement().isAfter(LocalDate.now(Heure.MAROC))) throw invalide(
      "dateEvenement",
      "La date ne peut pas être future."
    );
    var a = new Annonce();
    a.auteur = membre.actuel();
    a.categorie = categories
      .findById(p.categorieId())
      .orElseThrow(() -> invalide("categorieId", "Catégorie inconnue."));
    a.lieu = lieux.findById(p.lieuId()).orElseThrow(() -> invalide("lieuId", "Lieu inconnu."));
    a.nom = p.nom().strip();
    a.description = p.description().strip();
    a.type = p.type();
    a.statut = "PERDU".equals(a.type) ? "EN_RECHERCHE" : "DISPONIBLE";
    a.dateEvenement = p.dateEvenement();
    a.createdAt = Heure.utc();
    a.photoPath = fichiers.deposer(p.photo(), false);
    return new Numero(annonces.save(a).id);
  }

  public List<Fiche> recherche(Criteres c) {
    if (c.type() != null && !Set.of("PERDU", "TROUVE").contains(c.type())) throw invalide(
      "type",
      "Type inconnu."
    );
    if (
      c.statut() != null && !Set.of("EN_RECHERCHE", "DISPONIBLE", "RESERVE", "RESTITUE").contains(c.statut())
    ) throw invalide("statut", "Statut inconnu.");
    long moi = membre.actuel().id;
    var liste = annonces.findAll((a, query, cb) -> {
      List<Predicate> p = new ArrayList<>();
      if (c.q() != null && !c.q().isBlank()) {
        String q =
          "%" +
          c
            .q()
            .strip()
            .replaceAll("\\s+", " ")
            .toLowerCase(Locale.ROOT)
            .replace("!", "!!")
            .replace("%", "!%")
            .replace("_", "!_") +
          "%";
        p.add(
          cb.or(
            cb.like(cb.lower(a.get("nom")), q, '!'),
            cb.like(cb.lower(a.get("description")), q, '!'),
            cb.like(cb.lower(a.get("categorie").get("nom")), q, '!'),
            cb.like(cb.lower(a.get("lieu").get("nom")), q, '!')
          )
        );
      }
      if (c.type() != null) p.add(cb.equal(a.get("type"), c.type()));
      if (c.statut() != null) p.add(cb.equal(a.get("statut"), c.statut()));
      if (c.categorieId() != null) p.add(cb.equal(a.get("categorie").get("id"), c.categorieId()));
      if (c.lieuId() != null) p.add(cb.equal(a.get("lieu").get("id"), c.lieuId()));
      if (c.date() != null) p.add(cb.equal(a.get("dateEvenement"), c.date()));
      return cb.and(p.toArray(Predicate[]::new));
    }, Sort.by("createdAt", "id").descending());
    var deja = new HashSet<Long>(demandes.idsDemandes(moi));
    return liste
      .stream()
      .map(a -> Fiche.de(a, moi, a.disponible() && a.auteur.id != moi && !deja.contains(a.id)))
      .toList();
  }

  public List<Fiche> personnelles() {
    long moi = membre.actuel().id;
    return annonces
      .findByAuteurIdOrderByCreatedAtDescIdDesc(moi)
      .stream()
      .map(a -> Fiche.de(a, moi, false))
      .toList();
  }

  public Fiche detail(long id) {
    var a = annonces.findById(id).orElseThrow(() -> absent());
    long moi = membre.actuel().id;
    return Fiche.de(
      a,
      moi,
      a.disponible() && a.auteur.id != moi && !demandes.existsByAnnonceIdAndDemandeurId(id, moi)
    );
  }

  public ResponseEntity<FileSystemResource> photo(long id) {
    return fichiers.ouvrir(annonces.findById(id).orElseThrow(() -> absent()).photoPath, false);
  }
}
