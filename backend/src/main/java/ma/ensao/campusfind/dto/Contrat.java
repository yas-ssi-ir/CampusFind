package ma.ensao.campusfind.dto;

import static ma.ensao.campusfind.service.Heure.locale;

import jakarta.validation.constraints.*;
import java.time.*;
import ma.ensao.campusfind.entity.*;
import org.springframework.web.multipart.MultipartFile;

public final class Contrat {

  private Contrat() {}

  public record Numero(Long id) {}

  public record Publication(
    @NotNull(message = "Indiquez le type.")
    @Pattern(regexp = "PERDU|TROUVE", message = "Type invalide.")
    String type,
    @NotBlank(message = "Précisez le nom.") @Size(max = 100, message = "100 caractères maximum.") String nom,
    @NotBlank(message = "Ajoutez une description.")
    @Size(max = 1500, message = "1 500 caractères maximum.")
    String description,
    @NotNull(message = "Choisissez une catégorie.") Long categorieId,
    @NotNull(message = "Choisissez un lieu.") Long lieuId,
    @NotNull(message = "Indiquez une date.") LocalDate dateEvenement,
    MultipartFile photo
  ) {}

  public record Criteres(
    String q,
    String type,
    Long categorieId,
    Long lieuId,
    LocalDate date,
    String statut
  ) {}

  public record Fiche(
    Long id,
    String nom,
    String description,
    String type,
    String statut,
    String categorie,
    String lieu,
    LocalDate dateEvenement,
    OffsetDateTime createdAt,
    String photo,
    boolean estAuteur,
    boolean peutReclamer
  ) {
    public static Fiche de(Annonce a, long moi, boolean eligible) {
      return new Fiche(
        a.id,
        a.nom,
        a.description,
        a.type,
        a.statut,
        a.categorie.nom,
        a.lieu.nom,
        a.dateEvenement,
        locale(a.createdAt),
        a.photoPath == null ? null : "/api/annonces/" + a.id + "/photo",
        a.auteur.id == moi,
        eligible
      );
    }
  }

  public record Depot(
    @NotBlank(message = "Ajoutez un message.")
    @Size(max = 800, message = "800 caractères maximum.")
    String message,
    @NotBlank(message = "Décrivez le signe distinctif.")
    @Size(max = 1000, message = "1 000 caractères maximum.")
    String justification,
    MultipartFile preuve
  ) {}

  public record Demande(
    Long id,
    Long annonceId,
    String objet,
    String demandeur,
    String message,
    String justification,
    String preuve,
    String statut,
    OffsetDateTime createdAt,
    OffsetDateTime dateDecision
  ) {
    public static Demande de(Reclamation r) {
      return new Demande(
        r.id,
        r.annonce.id,
        r.annonce.nom,
        r.demandeur.nom,
        r.message,
        r.justification,
        r.preuvePath == null ? null : "/api/reclamations/" + r.id + "/preuve",
        r.statut,
        locale(r.createdAt),
        locale(r.dateDecision)
      );
    }
  }

  public record Decision(
    @NotNull(message = "Décision obligatoire.")
    @Pattern(regexp = "ACCEPTER|REFUSER", message = "Décision invalide.")
    String decision
  ) {}

  public record Resultat(String statut, Long restitutionId) {}

  public record RendezVous(
    @NotNull(message = "Choisissez un lieu.") Long lieuId,
    @NotNull(message = "Indiquez une date et une heure.") OffsetDateTime datePrevue
  ) {}

  public record Remise(
    Long id,
    Long annonceId,
    String objet,
    String auteur,
    String demandeur,
    boolean estAuteur,
    String statut,
    String lieu,
    OffsetDateTime datePrevue,
    OffsetDateTime dateEffective
  ) {
    public static Remise de(Restitution r, long moi) {
      var a = r.reclamation.annonce;
      return new Remise(
        r.id,
        a.id,
        a.nom,
        a.auteur.nom,
        r.reclamation.demandeur.nom,
        a.auteur.id == moi,
        r.statut,
        r.lieu == null ? null : r.lieu.nom,
        locale(r.datePrevue),
        locale(r.dateEffective)
      );
    }
  }
}
