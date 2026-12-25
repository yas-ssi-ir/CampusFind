-- Première installation sur un MySQL local dédié au projet.
-- Ne pas exécuter si le compte campusfind existe déjà pour un autre usage.
-- Le mot de passe généré s'affiche UNE seule fois dans le client MySQL.
CREATE USER IF NOT EXISTS 'campusfind'@'127.0.0.1' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, CREATE, ALTER, INDEX, REFERENCES ON campusfind_dev.* TO 'campusfind'@'127.0.0.1';
GRANT SELECT, INSERT, UPDATE, CREATE, ALTER, INDEX, REFERENCES ON campusfind_demo.* TO 'campusfind'@'127.0.0.1';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON campusfind_test.* TO 'campusfind'@'127.0.0.1';
