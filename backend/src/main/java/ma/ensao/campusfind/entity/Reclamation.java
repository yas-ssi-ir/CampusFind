package ma.ensao.campusfind.entity;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name = "reclamations")
public class Reclamation {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @ManyToOne(optional = false)
  public Annonce annonce;

  @ManyToOne(optional = false)
  public Utilisateur demandeur;

  public String message, justification, preuvePath, statut;
  public LocalDateTime dateDecision, createdAt;
}
