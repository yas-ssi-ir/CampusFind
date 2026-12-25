package ma.ensao.campusfind.service;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StatistiqueService {

  private final JdbcTemplate db;

  public StatistiqueService(JdbcTemplate db) {
    this.db = db;
  }

  @Transactional(readOnly = true)
  public Map<String, Object> tableau() {
    var resultat = db.queryForMap(
      """
      SELECT COUNT(*) AS total, COUNT(IF(type='PERDU',1,NULL)) AS perdus,
        COUNT(IF(type='TROUVE',1,NULL)) AS trouves,
        COUNT(IF(statut='RESTITUE',1,NULL)) AS restitues,
        (SELECT COUNT(*) FROM reclamations WHERE statut='EN_ATTENTE') AS enAttente,
        ROUND(100.0 * SUM(statut='RESTITUE')/NULLIF(SUM(type='TROUVE'),0),1) AS taux
      FROM annonces"""
    );
    resultat.put(
      "categories",
      db.queryForList(
        """
        SELECT c.nom, COUNT(*) AS effectif FROM annonces a JOIN categories c ON a.categorie_id=c.id
        GROUP BY c.id,c.nom ORDER BY effectif DESC,c.nom"""
      )
    );
    resultat.put(
      "lieux",
      db.queryForList(
        """
        SELECT l.nom, COUNT(*) AS effectif FROM annonces a JOIN lieux l ON a.lieu_id=l.id
        GROUP BY l.id,l.nom ORDER BY effectif DESC,l.nom"""
      )
    );
    return resultat;
  }
}
