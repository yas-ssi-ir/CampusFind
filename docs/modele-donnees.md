# Modèle relationnel

Les quatre scripts de `backend/src/main/resources/db/migration` sont la référence. Flyway les applique dans l’ordre et conserve leurs sommes de contrôle. Hibernate valide les correspondances. Pour toute évolution déjà partagée, ajoutez une nouvelle migration versionnée.

## Relations métier

```mermaid
erDiagram
    USERS ||--o{ ANNONCES : publie
    CATEGORIES ||--o{ ANNONCES : classe
    LIEUX ||--o{ ANNONCES : situe
    ANNONCES ||--o{ RECLAMATIONS : recoit
    USERS ||--o{ RECLAMATIONS : depose
    RECLAMATIONS ||--o| RESTITUTIONS : produit
    LIEUX o|--o{ RESTITUTIONS : accueille
    USERS {
      bigint id PK
      varchar nom
      varchar email UK
      varchar password_hash
      datetime created_at
      datetime updated_at
    }
    CATEGORIES {
      bigint id PK
      varchar nom UK
    }
    LIEUX {
      bigint id PK
      varchar nom UK
    }
    ANNONCES {
      bigint id PK
      bigint auteur_id FK
      bigint categorie_id FK
      bigint lieu_id FK
      varchar nom
      varchar description
      varchar type
      varchar statut
      date date_evenement
      varchar photo_path
      datetime created_at
      datetime updated_at
    }
    RECLAMATIONS {
      bigint id PK
      bigint annonce_id FK
      bigint demandeur_id FK
      varchar message
      varchar justification
      varchar preuve_path
      varchar statut
      datetime date_decision
      datetime created_at
      bigint annonce_acceptee UK
    }
    RESTITUTIONS {
      bigint id PK
      bigint reclamation_id FK, UK
      bigint lieu_id FK
      datetime date_prevue
      datetime date_effective
      varchar statut
      datetime created_at
      datetime updated_at
    }
    INFOS_CAMPUS {
      bigint id PK
      varchar titre
      varchar consignes
      varchar service
      varchar contact_officiel
      varchar source
      date date_verification
    }
```

Une annonce appartient à un seul auteur, une catégorie et un lieu. Un membre peut publier ou réclamer plusieurs objets. Une demande a exactement un demandeur et une annonce. Une restitution correspond à une seule demande. Elle n’a de lieu qu’après la planification. Les consignes sont autonomes. La table technique `flyway_schema_history` est gérée par Flyway.

## Types, contraintes et index

Toutes les tables métier utilisent InnoDB. Chaque `id` est un `BIGINT AUTO_INCREMENT PRIMARY KEY`. Les dates calendaires sont des `DATE`. Les horodatages sont des `DATETIME(6)` en UTC. Les clés étrangères sont des `BIGINT` indexés, sans suppression en cascade. Les champs indiqués par `?` acceptent `NULL`. Les nombres entre parenthèses sont les longueurs maximales des textes `VARCHAR`.

| Migration et table | Champs et contraintes supplémentaires |
|---|---|
| V1 · `users` | nom(100), email(190) unique, empreinte password_hash(255), created_at, updated_at. Adresses fictives en minuscules, connexion normalisée. |
| V1 · `categories`, `lieux` | nom unique de 80 ou 100 caractères respectivement. |
| V1 · `infos_campus` | titre(100), consignes(1200), service(150)?, contact_officiel(190)?, source(500)?, date_verification?. |
| V2 · `annonces` | auteur_id, categorie_id, lieu_id, nom(100), description(1500), type(12), statut(24), date_evenement, photo_path(100)?, created_at, updated_at. Index sur date_evenement, statut, (type, statut) et (created_at, id). Un CHECK associe le type aux statuts admissibles. |
| V3 · `reclamations` | annonce_id, demandeur_id, message(800), justification(1000), preuve_path(100)?, statut(24), date_decision?, created_at, annonce_acceptee? calculée. UNIQUE (annonce_id, demandeur_id), UNIQUE (annonce_acceptee), INDEX (statut, annonce_id). Date de décision obligatoire après décision et nulle avant. |
| V4 · `restitutions` | reclamation_id unique, lieu_id?, date_prevue?, date_effective?, statut(24), created_at, updated_at. Un CHECK lie les trois champs facultatifs à l’étape de remise. |

La recherche utilise des paramètres liés et échappe les caractères spéciaux de LIKE. Le groupe de conditions textuelles emploie OU et les critères structurés emploient ET. Une recherche de sous-chaîne peut parcourir les lignes. La V1 renvoie la liste complète, adaptée au volume de la démonstration.

## Règles et concurrence

```mermaid
stateDiagram-v2
    [*] --> DISPONIBLE : Objet trouvé
    DISPONIBLE --> DISPONIBLE : Refus isolé
    DISPONIBLE --> RESERVE : Acceptation unique
    RESERVE --> RESTITUE : Remise confirmée
    RESTITUE --> [*]
```

Une perte reste `EN_RECHERCHE` et ne suit pas ce cycle. La publication et l’événement ont des dates distinctes. Une demande passe de `EN_ATTENTE` à `ACCEPTEE` ou `REFUSEE`. Une remise passe de `A_PLANIFIER` à `PLANIFIEE` puis `TERMINEE`.

1. Pour une décision, le service ne lit d’abord que l’identifiant de l’annonce. Dépôt, refus, acceptation, planification et confirmation verrouillent l’annonce par `PESSIMISTIC_WRITE` dans une transaction en `READ_COMMITTED`.
2. Après le verrou, le service charge les données, vérifie l’utilisateur et les états. Un refus ne modifie aucune autre demande. Une acceptation met à jour toutes les demandes en attente et réserve l’objet. La transaction écrit ces états avant de créer la remise.
3. La colonne générée `annonce_acceptee` contient `annonce_id` pour une acceptation et `NULL` autrement. L’index unique interdit une seconde gagnante. L’unicité de `reclamation_id` interdit une seconde remise de la même demande. La règle intertables « demande acceptée » est contrôlée dans le service.
4. La seconde transaction attend, relit les statuts et reçoit un conflit 409 si la première a gagné. Tout échec avant validation annule l’ensemble. Une synchronisation transactionnelle nettoie les fichiers ajoutés en cas d’annulation.
5. Seul l’auteur confirme une remise planifiée. Une répétition reçoit 409 et préserve `date_effective`. Le calcul des totaux interroge les annonces indépendamment du nombre de demandes. Les lieux du graphique sont les lieux d’événement.

## Vérifications en lecture seule

Depuis le schéma `campusfind_demo` dans MySQL, après la remise, la première requête doit donner une ligne par objet et la seconde aucune ligne.

```sql
SELECT a.id, a.nom, a.type, a.statut, COUNT(c.id) AS demandes,
       COUNT(r.id) AS remises, MAX(r.date_effective) AS remise_utc
FROM annonces a
LEFT JOIN reclamations c ON c.annonce_id=a.id
LEFT JOIN restitutions r ON r.reclamation_id=c.id
GROUP BY a.id, a.nom, a.type, a.statut
ORDER BY a.id;

SELECT annonce_id, COUNT(*) AS gagnantes
FROM reclamations
WHERE statut='ACCEPTEE'
GROUP BY annonce_id HAVING COUNT(*)>1;
```
