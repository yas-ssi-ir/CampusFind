package ma.ensao.campusfind.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "lieux")
public class Lieu {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  public String nom;
}
