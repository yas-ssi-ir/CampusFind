package ma.ensao.campusfind.repository;

import java.util.*;
import ma.ensao.campusfind.entity.Restitution;
import org.springframework.data.jpa.repository.*;

public interface RestitutionRepository extends JpaRepository<Restitution, Long> {
  @Query("select r.reclamation.annonce.id from Restitution r where r.id=:id")
  Optional<Long> objet(long id);

  @Query(
    "select r from Restitution r where r.reclamation.annonce.auteur.id=:id or r.reclamation.demandeur.id=:id order by r.id desc"
  )
  List<Restitution> duMembre(long id);
}
