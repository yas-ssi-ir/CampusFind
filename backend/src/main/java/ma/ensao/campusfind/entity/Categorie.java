package ma.ensao.campusfind.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "categories")
public class Categorie {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  public String nom;
}
