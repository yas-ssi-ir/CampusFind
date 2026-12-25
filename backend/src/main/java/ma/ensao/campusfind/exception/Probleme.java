package ma.ensao.campusfind.exception;

import java.util.Map;
import ma.ensao.campusfind.dto.Erreur;

public class Probleme extends RuntimeException {

  public final int statut;
  public final Erreur erreur;

  public Probleme(int statut, String code, String message, Map<String, String> champs) {
    super(message);
    this.statut = statut;
    this.erreur = new Erreur(code, message, champs);
  }

  public static Probleme invalide(String champ, String detail) {
    return new Probleme(400, "INVALIDE", "Vérifiez les champs indiqués.", Map.of(champ, detail));
  }

  public static Probleme absent() {
    return new Probleme(404, "ABSENT", "Ressource introuvable.", Map.of());
  }

  public static Probleme interdit() {
    return new Probleme(403, "INTERDIT", "Vous ne pouvez pas effectuer cette action.", Map.of());
  }

  public static Probleme conflit() {
    return new Probleme(
      409,
      "CONFLIT",
      "Cette action n’est plus possible. Actualisez la page pour consulter le nouvel état.",
      Map.of()
    );
  }
}
