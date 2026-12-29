package ma.ensao.campusfind.controller;

import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// Marqueur non secret activé uniquement sur une instance de répétition dédiée.
@RestController
@Profile("demo")
@ConditionalOnProperty(name = "campus.repetition")
public class RepetitionController {
  private final UUID marqueur;
  private final JdbcTemplate db;

  public RepetitionController(@Value("${campus.repetition}") UUID marqueur, JdbcTemplate db) {
    this.marqueur = marqueur;
    this.db = db;
  }

  @GetMapping("/api/repetition")
  public ResponseEntity<UUID> cible() {
    boolean isolee = Boolean.TRUE.equals(db.queryForObject(
      "SELECT DATABASE()='campusfind_demo' AND @@port NOT IN (3306,3307)", Boolean.class
    ));
    return isolee ? ResponseEntity.ok(marqueur) : ResponseEntity.notFound().build();
  }
}
