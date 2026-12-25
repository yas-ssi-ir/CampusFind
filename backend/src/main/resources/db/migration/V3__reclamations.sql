CREATE TABLE reclamations (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 annonce_id BIGINT NOT NULL, demandeur_id BIGINT NOT NULL,
 message VARCHAR(800) NOT NULL, justification VARCHAR(1000) NOT NULL,
 preuve_path VARCHAR(100), statut VARCHAR(24) NOT NULL, date_decision DATETIME(6),
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 annonce_acceptee BIGINT GENERATED ALWAYS AS
    (CASE WHEN statut='ACCEPTEE' THEN annonce_id ELSE NULL END) STORED,
 UNIQUE KEY uq_gagnant(annonce_acceptee),
 UNIQUE KEY uq_demande(annonce_id,demandeur_id),
 FOREIGN KEY (annonce_id) REFERENCES annonces(id),
 FOREIGN KEY (demandeur_id) REFERENCES users(id),
 CHECK ((statut='EN_ATTENTE' AND date_decision IS NULL) OR
        (statut IN ('ACCEPTEE','REFUSEE') AND date_decision IS NOT NULL)),
 INDEX ix_decision(statut,annonce_id)
) ENGINE=InnoDB;
