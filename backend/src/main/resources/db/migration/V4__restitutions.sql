CREATE TABLE restitutions (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 reclamation_id BIGINT NOT NULL UNIQUE, lieu_id BIGINT,
 date_prevue DATETIME(6), date_effective DATETIME(6), statut VARCHAR(24) NOT NULL,
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
 FOREIGN KEY (reclamation_id) REFERENCES reclamations(id),
 FOREIGN KEY (lieu_id) REFERENCES lieux(id),
 CHECK ((statut='A_PLANIFIER' AND date_prevue IS NULL AND lieu_id IS NULL AND date_effective IS NULL)
    OR (statut='PLANIFIEE' AND date_prevue IS NOT NULL AND lieu_id IS NOT NULL AND date_effective IS NULL)
    OR (statut='TERMINEE' AND date_prevue IS NOT NULL AND lieu_id IS NOT NULL AND date_effective IS NOT NULL))
) ENGINE=InnoDB;
