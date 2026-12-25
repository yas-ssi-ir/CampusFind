package ma.ensao.campusfind.entity;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name = "annonces")
public class Annonce {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @ManyToOne(optional = false)
  public Utilisateur auteur;

  @ManyToOne(optional = false)
  public Categorie categorie;

  @ManyToOne(optional = false)
  public Lieu lieu;

  public String nom, description, type, statut, photoPath;
  public LocalDate dateEvenement;
  public LocalDateTime createdAt;

  public boolean disponible() {
    return "TROUVE".equals(type) && "DISPONIBLE".equals(statut);
  }
}
