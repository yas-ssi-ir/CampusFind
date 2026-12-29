package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import java.nio.file.*;
import java.util.UUID;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
abstract class BaseIntegration {

  @Autowired
  MockMvc mvc;

  @Autowired
  JdbcTemplate db;

  @Autowired
  PasswordEncoder encoder;

  static final String SECRET = UUID.randomUUID().toString();
  static final String A = "a@it.invalid",
    B = "b@it.invalid",
    C = "c@it.invalid";
  static final Path tmp;

  static {
    try {
      tmp = Files.createTempDirectory("campus-tests");
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  @DynamicPropertySource
  static void config(DynamicPropertyRegistry props) {
    props.add("campus.storage", tmp::toString);
    props.add("campus.max-mb", () -> 5);
  }

  String scalaire(String sql) {
    return db.queryForObject(sql, String.class);
  }

  int nombre(String sql) {
    return db.queryForObject(sql, Integer.class);
  }

  @BeforeEach
  void isoler() throws Exception {
    assertEquals("campusfind_test", scalaire("SELECT DATABASE()"));
    String version = scalaire("SELECT VERSION()");
    assertTrue(
        version.equals("8.0.46") || version.startsWith("8.4."),
        "Tests réservés à MySQL 8.0.46 ou 8.4.x. Version détectée : " + version
    );
    assertEquals(1, nombre("SELECT @@SESSION.foreign_key_checks"), "Clés étrangères désactivées");
    assertEquals(1, nombre("SELECT @@SESSION.unique_checks"), "Contrôles d’unicité désactivés");
    assertEquals(
        3,
        nombre("""
            SELECT COUNT(DISTINCT table_name) FROM information_schema.table_constraints
            WHERE table_schema = DATABASE() AND table_name IN ('annonces','reclamations','restitutions')
              AND constraint_type = 'CHECK' AND enforced = 'YES'
            """),
        "Contraintes CHECK manquantes ou désactivées"
    );
    assertEquals(
      0,
      nombre("SELECT COUNT(*) FROM users WHERE email NOT IN ('a@it.invalid','b@it.invalid','c@it.invalid')"),
      "Base réservée aux tests automatiques. Présence de données étrangères."
    );
    for (String table : new String[] { "restitutions", "reclamations", "annonces", "users" })
      db.update("DELETE FROM " + table);
    try (var files = Files.list(tmp)) {
      for (var file : files.toList()) Files.delete(file);
    }
    String hash = encoder.encode(SECRET);
    for (int i = 0; i < 3; i++) db.update(
      "INSERT INTO users(id,nom,email,password_hash) VALUES(?,?,?,?)",
      i + 1,
      "Test " + i,
      new String[] { A, B, C }[i],
      hash
    );
  }

  void objet(long id, String nom, String type, int lieu) {
    db.update(
      """
      INSERT INTO annonces(id,auteur_id,categorie_id,lieu_id,nom,description,type,statut,date_evenement)
      VALUES(?,1,1,?,?,'Métal bleu',?,?,'2025-01-15')""",
      id,
      lieu,
      nom,
      type,
      type.equals("PERDU") ? "EN_RECHERCHE" : "DISPONIBLE"
    );
  }

  void concurrence() {
    objet(1, "Gourde", "TROUVE", 1);
    for (int i = 2; i <= 3; i++) db.update(
      """
      INSERT INTO reclamations(id,annonce_id,demandeur_id,message,justification,statut)
      VALUES(?,1,?,'Bonjour','Initiales','EN_ATTENTE')""",
      i,
      i
    );
  }

  ResultActions decision(String qui, long id, String action) throws Exception {
    return mvc.perform(
      patch("/api/reclamations/" + id + "/decision")
        .with(user(qui))
        .with(csrf())
        .contentType("application/json")
        .content("{\"decision\":\"" + action + "\"}")
    );
  }

  ResultActions voir(String qui, String url) throws Exception {
    return mvc.perform(get("/api" + url).with(user(qui)));
  }
}
