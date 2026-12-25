package ma.ensao.campusfind.security;

import ma.ensao.campusfind.entity.Utilisateur;
import ma.ensao.campusfind.repository.UtilisateurRepository;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class Membre {

  private final UtilisateurRepository users;

  public Membre(UtilisateurRepository users) {
    this.users = users;
  }

  public Utilisateur actuel() {
    String email = SecurityContextHolder.getContext().getAuthentication().getName();
    return users
      .findByEmail(email)
      .orElseThrow(() -> new AuthenticationCredentialsNotFoundException("Session expirée"));
  }
}
