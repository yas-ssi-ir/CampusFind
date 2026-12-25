package ma.ensao.campusfind.repository;

import java.util.*;
import ma.ensao.campusfind.entity.Reclamation;
import org.springframework.data.jpa.repository.*;

public interface ReclamationRepository extends JpaRepository<Reclamation, Long> {
  @Query("select r.annonce.id from Reclamation r where r.id=:id")
  Optional<Long> objet(long id);

  @Query("select r.annonce.id from Reclamation r where r.demandeur.id=:moi")
  List<Long> idsDemandes(long moi);

  boolean existsByAnnonceIdAndDemandeurId(long id, long membre);
  List<Reclamation> findByAnnonceIdAndStatut(long id, String statut);
  List<Reclamation> findByAnnonceAuteurIdOrderByIdDesc(long id);
  List<Reclamation> findByDemandeurIdOrderByIdDesc(long id);
}
