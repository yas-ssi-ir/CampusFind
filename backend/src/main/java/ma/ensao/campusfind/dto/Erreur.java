package ma.ensao.campusfind.dto;

import java.util.Map;

public record Erreur(String code, String message, Map<String, String> champs) {
  public Erreur(String code, String message) {
    this(code, message, Map.of());
  }
}
