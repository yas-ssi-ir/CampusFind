package ma.ensao.campusfind.controller;

import java.util.*;
import ma.ensao.campusfind.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ReferentielController {

  public record Option(Long id, String nom) {}

  private final CategorieRepository categories;
  private final LieuRepository lieux;
  private final JdbcTemplate sql;

  public ReferentielController(CategorieRepository categories, LieuRepository lieux, JdbcTemplate sql) {
    this.categories = categories;
    this.lieux = lieux;
    this.sql = sql;
  }

  @GetMapping("/categories")
  public List<Option> categories() {
    return categories
      .findAll(Sort.by("nom"))
      .stream()
      .map(c -> new Option(c.id, c.nom))
      .toList();
  }

  @GetMapping("/lieux")
  public List<Option> lieux() {
    return lieux
      .findAll(Sort.by("nom"))
      .stream()
      .map(c -> new Option(c.id, c.nom))
      .toList();
  }

  @GetMapping("/campus")
  public List<Map<String, Object>> campus() {
    return sql.queryForList(
      """
      SELECT id,titre,consignes,
          IF(source<>'' AND date_verification<=CURRENT_DATE,service,NULL) AS service,
          IF(source<>'' AND date_verification<=CURRENT_DATE,contact_officiel,NULL) AS contactOfficiel,
          IF(date_verification<=CURRENT_DATE,source,NULL) AS source,date_verification AS dateVerification
      FROM infos_campus ORDER BY id"""
    );
  }
}
