package ma.ensao.campusfind.controller;

import java.util.Map;
import ma.ensao.campusfind.security.Membre;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class SessionController {

  private final Membre membre;

  public SessionController(Membre membre) {
    this.membre = membre;
  }

  @GetMapping("/csrf")
  public Map<String, Object> token(CsrfToken csrf, java.security.Principal principal) {
    return Map.of(
      "headerName",
      csrf.getHeaderName(),
      "token",
      csrf.getToken(),
      "connecte",
      principal != null
    );
  }

  public record Profil(Long id, String nom, String email) {}

  @GetMapping("/me")
  public Profil me() {
    var user = membre.actuel();
    return new Profil(user.id, user.nom, user.email);
  }
}
