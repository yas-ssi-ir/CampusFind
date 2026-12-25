package ma.ensao.campusfind.repository;

import java.util.Optional;
import ma.ensao.campusfind.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
  Optional<Utilisateur> findByEmail(String email);
}
