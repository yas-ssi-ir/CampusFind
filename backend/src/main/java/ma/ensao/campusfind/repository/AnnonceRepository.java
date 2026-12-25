package ma.ensao.campusfind.repository;

import jakarta.persistence.LockModeType;
import java.util.*;
import ma.ensao.campusfind.entity.Annonce;
import org.springframework.data.jpa.repository.*;

public interface AnnonceRepository extends JpaRepository<Annonce, Long>, JpaSpecificationExecutor<Annonce> {
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select a from Annonce a where a.id=:id")
  Optional<Annonce> verrouiller(long id);

  List<Annonce> findByAuteurIdOrderByCreatedAtDescIdDesc(long id);
}
