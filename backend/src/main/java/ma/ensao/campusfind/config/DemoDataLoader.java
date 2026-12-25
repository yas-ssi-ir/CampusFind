package ma.ensao.campusfind.config;

import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.*;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile({ "demo", "dev" })
public class DemoDataLoader implements ApplicationRunner {

  private final ma.ensao.campusfind.service.FichierService fichiers;
  private final JdbcTemplate db;
  private final PasswordEncoder encoder;
  private final String profil, secret;

  public DemoDataLoader(
    ma.ensao.campusfind.service.FichierService fichiers,
    JdbcTemplate db,
    PasswordEncoder encoder,
    @Value("${campus.profile}") String profil,
    @Value("${campus.demo-password}") String secret
  ) {
    this.fichiers = fichiers;
    this.db = db;
    this.encoder = encoder;
    this.profil = profil;
    this.secret = secret;
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    if (
      !("campusfind_" + profil).equals(db.queryForObject("select database()", String.class)) ||
      !java.util.Set.of("dev", "demo").contains(profil)
    ) throw new IllegalStateException("Profil incompatible.");
    if (secret.isBlank() && profil.equals("dev")) return;
    if (
      secret.strip().length() < 12 || secret.getBytes(StandardCharsets.UTF_8).length > 72
    ) throw new IllegalStateException(
      "Définissez CF_DEMO_PASSWORD avec au moins 12 caractères et au plus 72 octets."
    );
    long a = membre("a", "Amal B."),
      b = membre("b", "Bilal R.");
    long c = membre("c", "Chaïma S.");
    if (!profil.equals("demo") || db.queryForObject("SELECT COUNT(*) FROM annonces", Long.class) > 0) return;
    long f2 = objet(
      a,
      "Écouteurs",
      "Boîtier blanc retrouvé sur un banc.",
      "Électronique",
      "Hall A",
      "TROUVE",
      "RESTITUE",
      7
    );
    db.update(
      """
      INSERT INTO reclamations(annonce_id,demandeur_id,message,justification,statut,created_at,date_decision)
      VALUES(?,?,'Je reconnais le boîtier.','Petit point vert à l’intérieur.','ACCEPTEE',
             UTC_TIMESTAMP()-INTERVAL 6 DAY,UTC_TIMESTAMP()-INTERVAL 5 DAY)""",
      f2,
      b
    );
    long demande = dernier();
    db.update(
      """
      INSERT INTO restitutions(reclamation_id,lieu_id,date_prevue,date_effective,statut,created_at)
      SELECT ?,id,UTC_TIMESTAMP()-INTERVAL 4 DAY,UTC_TIMESTAMP()-INTERVAL 4 DAY,'TERMINEE',
      UTC_TIMESTAMP()-INTERVAL 5 DAY FROM lieux WHERE nom='Hall A'""",
      demande
    );
    long f3 = objet(
      b,
      "Clés",
      "Trousseau avec un porte-clés en cuir, près de la terrasse.",
      "Accessoires",
      "Cafétéria",
      "TROUVE",
      "DISPONIBLE",
      4
    );
    long f4 = objet(
      a,
      "Calculatrice",
      "Calculatrice scientifique noire dans la salle de lecture.",
      "Électronique",
      "Bibliothèque",
      "TROUVE",
      "DISPONIBLE",
      3
    );
    long p1 = objet(
      b,
      "Chargeur",
      "Chargeur USB-C blanc oublié près d’une prise.",
      "Électronique",
      "Hall A",
      "PERDU",
      "EN_RECHERCHE",
      2
    );
    objet(
      c,
      "Carte étudiante",
      "Carte dans une pochette bleue perdue à midi.",
      "Documents",
      "Cafétéria",
      "PERDU",
      "EN_RECHERCHE",
      1
    );
    photo(f2, "F2");
    photo(f3, "F3");
    photo(f4, "F4");
    photo(p1, "P1");
  }

  private void photo(long id, String ref) {
    db.update("UPDATE annonces SET photo_path=? WHERE id=?", fichiers.exemple(ref), id);
  }

  private long membre(String lettre, String nom) {
    var email = lettre + "@example.test";
    var ids = db.queryForList("SELECT id FROM users WHERE email=?", Long.class, email);
    if (!ids.isEmpty()) return ids.getFirst();
    db.update("INSERT INTO users(nom,email,password_hash) VALUES(?,?,?)", nom, email, encoder.encode(secret));
    return dernier();
  }

  private long objet(
    long auteur,
    String nom,
    String desc,
    String categorie,
    String lieu,
    String type,
    String statut,
    int jours
  ) {
    int n = db.update(
      """
      INSERT INTO annonces(auteur_id,categorie_id,lieu_id,nom,description,type,statut,date_evenement,created_at)
      SELECT ?,c.id,l.id,?,?,?,?,UTC_DATE()-INTERVAL ? DAY,UTC_TIMESTAMP()-INTERVAL ? DAY
      FROM categories c CROSS JOIN lieux l WHERE c.nom=? AND l.nom=?""",
      auteur,
      nom,
      desc,
      type,
      statut,
      jours,
      jours,
      categorie,
      lieu
    );
    if (n != 1) throw new IllegalStateException("Référentiels de démo incomplets.");
    return dernier();
  }

  private long dernier() {
    return db.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
  }
}
