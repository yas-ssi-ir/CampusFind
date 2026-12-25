CREATE TABLE annonces (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 auteur_id BIGINT NOT NULL, categorie_id BIGINT NOT NULL, lieu_id BIGINT NOT NULL,
 nom VARCHAR(100) NOT NULL, description VARCHAR(1500) NOT NULL,
 type VARCHAR(12) NOT NULL, statut VARCHAR(24) NOT NULL,
 date_evenement DATE NOT NULL, photo_path VARCHAR(100),
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
 FOREIGN KEY (auteur_id) REFERENCES users(id),
 FOREIGN KEY (categorie_id) REFERENCES categories(id),
 FOREIGN KEY (lieu_id) REFERENCES lieux(id),
 CHECK ((type='PERDU' AND statut='EN_RECHERCHE') OR
        (type='TROUVE' AND statut IN ('DISPONIBLE','RESERVE','RESTITUE'))),
 INDEX ix_date (date_evenement), INDEX ix_type_statut (type,statut),
 INDEX ix_publication (created_at,id), INDEX ix_statut (statut)
) ENGINE=InnoDB;
