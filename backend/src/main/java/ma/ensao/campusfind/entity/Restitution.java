package ma.ensao.campusfind.entity;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name = "restitutions")
public class Restitution {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @OneToOne(optional = false)
  public Reclamation reclamation;

  @ManyToOne
  public Lieu lieu;

  public String statut;
  public LocalDateTime datePrevue, dateEffective;
}
