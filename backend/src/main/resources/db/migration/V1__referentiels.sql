CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB;
CREATE TABLE categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE lieux (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE infos_campus (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(100) NOT NULL,
  consignes VARCHAR(1200) NOT NULL,
  service VARCHAR(150),
  contact_officiel VARCHAR(190),
  source VARCHAR(500),
  date_verification DATE
) ENGINE=InnoDB;
INSERT INTO categories(nom) VALUES ('Accessoires'),('Électronique'),('Documents'),('Vêtements'),('Fournitures'),('Autre');
INSERT INTO lieux(nom) VALUES ('Bibliothèque'),('Hall A'),('Cafétéria'),('Salle de cours'),('Amphithéâtre'),('Terrain de sport'),('Parking'),('Autre lieu du campus');
INSERT INTO infos_campus(titre,consignes) VALUES
('Vous avez trouvé un objet ?', 'Gardez-le en sécurité. Si vous le déposez, vérifiez auprès de l’école quel service peut le recevoir. Ne publiez ni coordonnées ni photo lisible d’une pièce d’identité.'),
('Vous reconnaissez un objet ?', 'Décrivez un signe distinctif dans la réclamation privée. Si vous joignez une preuve, masquez les informations sans rapport avec l’objet.'),
('Lors de la remise', 'Choisissez un endroit fréquenté du campus, de préférence près d’un service confirmé. Vérifiez ensemble le signe distinctif. Confirmez la remise seulement après avoir rendu l’objet.');
