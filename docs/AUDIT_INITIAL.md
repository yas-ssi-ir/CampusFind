# CampusFind — premier audit du 25 décembre 2026

**Avis pour l’équipe** — Conserver l’architecture actuelle. Les douze stories ont une implémentation identifiable. La priorité est de rendre la répétition reproductible, puis de sécuriser les changements de session et la récupération des erreurs avant de retoucher les écrans.

## 1. État de départ

- Projet ENSA d’Oujda, cinq étudiants, deux sprints. Les identifiants et objectifs proviennent du dossier et de la demande. Le statut Jira, les attributions et les critères d’acceptation externes n’ont pas été consultés.
- 114 fichiers suivis à l’ouverture. Un commit visible, `72f355a`. La lecture de GitHub avec `git ls-remote --heads origin` confirme une seule branche, main, au même commit que HEAD et origin/main. Le premier push est confirmé. Aucun envoi, commit ou changement de branche pendant l’audit.
- Seul fichier initial non suivi, REPRISE-CODEX.md, conservé localement. Lecture de ce fichier, du README et des six documents présents dans docs, crédits compris. `docs/echanges-campusfind.md` manque. Le [contexte de reprise](CONTEXTE_PROJET.md) consigne les faits vérifiés et les informations communiquées.
- Les deux serveurs existants répondent. Sur 8080 et via 5173, GET /api/categories donne 200 et six entrées, /api/campus donne 200 et trois entrées, /api/annonces donne 401 sans session. Le profil demo est déclaré par l’équipe. Le contenu privé et le schéma du serveur habituel sur 3306 n’ont pas été inspectés.

## 2. Architecture

```mermaid
flowchart LR
  UI[React et Router] -->|Axios /api| V[Vite 5173]
  UI -->|Photos et téléchargements /api| V
  V --> S[Spring Security 8080]
  S --> C[Contrôleurs MVC et DTO]
  C --> M[Services métier]
  M --> R[Spring Data JPA]
  R --> DB[(MySQL 3306)]
  M -->|Agrégats JDBC| DB
  C -->|Consignes JDBC| DB
  M --> F[Stockage privé par profil]
  Flyway -->|V1 à V4| DB
```

| Dossier | Responsabilité |
|---|---|
| backend/src/main/java/ma/ensao/campusfind | Démarrage, config, sécurité, six contrôleurs, DTO, exceptions, six entités, six repositories et services |
| backend/src/main/resources | YAML des profils, quatre migrations, quatre photos d’exemple |
| backend/src/test | BaseIntegration, huit classes de tests Spring et configuration Mockito |
| frontend/src | App, main, routes, contexte, pages, composants, services, styles, illustration et tests |
| scripts, demo | Création initiale des catalogues, droits, session PowerShell, JPEG et PDF fictifs |
| tests-e2e, docs | Parcours Playwright et documentation de livraison |

Le monolithe convient au volume et à l’équipe. Le proxy garde une origine commune. Vite sert au développement et à la répétition locale. Aucun environnement public n’a été évalué.

## 3. Backend

Java 21, Spring Boot 3.5.16, Maven Wrapper 3.9.11. Web MVC reçoit formulaires, multipart et JSON. Les records de Contrat portent les limites de taille et les champs obligatoires. Conseil transforme les exceptions en réponses structurées avec code, message et erreurs par champ. Les DTO évitent de sérialiser directement les entités. Le [contrat HTTP](api.md) décrit les 21 opérations, y compris connexion et déconnexion traitées par Spring Security.

- **Session** — BCrypt, rôle MEMBRE, cookie HttpOnly et SameSite=Lax, expiration après 45 minutes d’inactivité serveur. Secure dépend de CF_HTTPS. Le jeton CSRF, les catégories et les consignes sont lisibles anonymement. Le serveur déduit l’identité. Les droits métier dépendent de la relation avec l’objet.
- **Annonce** — AnnonceService impose auteur et état initial, contrôle date marocaine, catégorie et lieu. Recherche Criteria sur quatre champs, caractères spéciaux LIKE échappés, critères additionnels combinés par ET, tri par publication puis identifiant décroissants.
- **Réclamation** — ReclamationService vérifie la disponibilité, interdit sa propre annonce et le doublon. Le message et le signe distinctif sont obligatoires. Le fichier reste facultatif. La lecture de la preuve est réservée à son déposant et à l’auteur de l’annonce.
- **Décision** — DecisionService verrouille l’annonce avant de relire la demande. Un refus isolé laisse les autres demandes intactes. Une acceptation refuse les autres demandes en attente, réserve et crée une seule remise dans la même transaction.
- **Remise** — RestitutionService exige l’auteur pour planifier puis confirmer. Le rendez-vous doit être futur. La confirmation anticipée après planification est volontaire. Une répétition renvoie 409. Les instants sont stockés en UTC et affichés à Casablanca.
- **Fichiers** — PDFBox 3.0.7 contrôle la lisibilité des PDF privés, leur absence de chiffrement et la présence de pages. Les JPEG et PNG sont décodés, limités à 20 Mpx et réencodés. Limite d’entrée de 5 Mo par défaut. Noms aléatoires, lecture sans suivi du lien final, pièces privées téléchargées, cache interdit et nettoyage sur rollback. La validation PDF ne garantit pas l’innocuité du contenu.

## 4. Frontend

Node 24.13.0 et npm 11.6.2. Versions installées vérifiées par npm ls, React 19.3.1, Router 7.18.8, Axios 1.23.0, Bootstrap 5.3.9, Vite 7.3.8 et Vitest 4.1.12. Le lockfile est présent. Aucun changement de dépendance applicative.

App expose trois pages publiques et neuf routes protégées par Prive. AuthContext restaure la session et le chemin demandé. http.js ajoute le jeton aux écritures et diffuse les expirations. Les photos et liens de preuve utilisent directement le navigateur. FormulaireAnnonce mutualise les deux déclarations. Les filtres sont dans l’URL. MonEspace distingue annonces, demandes et historique. useEnvoi limite les doubles clics. useData rafraîchit certaines lectures au focus et toutes les 30 secondes. L’écran Statistiques propose aussi une actualisation manuelle.

## 5. Données et compatibilité

Trois catalogues séparés, campusfind_dev, campusfind_test et campusfind_demo. JDBC exige TLS. ProtectionBase contrôle produit et catalogue avant Flyway, clean est désactivé et Hibernate valide le schéma. Le script de droits réserve DELETE au catalogue de test. Le stockage des fichiers se sauvegarde avec le catalogue correspondant.

| Migration | Relations et invariants |
|---|---|
| V1 | users, categories, lieux et infos_campus. E-mail et noms de référentiels uniques. Consignes lues en JDBC. |
| V2 | annonces liées à un auteur, une catégorie et un lieu. Une perte reste EN_RECHERCHE. Une trouvaille passe de DISPONIBLE à RESERVE puis RESTITUE. |
| V3 | reclamations liées au demandeur et à l’annonce. Unicité du couple, date cohérente avec la décision et colonne calculée unique pour une seule acceptation. |
| V4 | restitutions liées à une seule réclamation, lieu optionnel avant planification. CHECK sur les dates et le lieu selon l’état. |

Voir le [diagramme relationnel et les états](modele-donnees.md). Les règles entre plusieurs tables dépendent aussi des services. Les écritures concurrentes utilisent READ_COMMITTED et un verrou pessimiste par annonce. Le taux divise les objets restitués par toutes les trouvailles, indépendamment des demandes. Le résultat vaut null en l’absence de trouvaille.

**Compatibilité démontrée sur une instance neuve** — Le contrôle de BaseIntegration excluait exactement la série locale. Il accepte maintenant 8.0.46 ou 8.4.x, conserve les protections du catalogue et des comptes et contrôle en plus les indicateurs de clés étrangères, d’unicité et la présence de CHECK actifs sur les trois tables métier. Aucune migration modifiée. Les essais de cette session portent sur 8.0.46 uniquement.

## 6. État des douze User Stories

Toutes sont présentes dans les sources. Les preuves ci-dessous distinguent les tests Java sur MySQL réel, les composants React avec HTTP simulé et le parcours Chrome à trois sessions. Une réussite ciblée ne vaut pas recette exhaustive du ticket.

| Sprint · US · Jira | Vérification réalisée | Limite ou contrôle à ajouter |
|---|---|---|
| 1 · US01 · SCRUM-10 | SessionTest, connexion, profil, déconnexion, identifiants invalides, refus sans CSRF. Trois connexions dans Chrome. | Expiration sur page ouverte et changement de compte entre onglets. |
| 1 · US02 · SCRUM-11 | AnnonceCreationTest et React, statut imposé, JPEG, date future, taille, rollback. Gourde avec photo relue dans Chrome. | Essai de fichier à la limite via HTTP réel. |
| 1 · US03 · SCRUM-12 | Java et React, perte sans photo, état EN_RECHERCHE, auteur déduit. | Publication de perte non rejouée dans Chrome pendant cet audit. |
| 1 · US04 · SCRUM-13 | AnnonceLectureTest, liste vide, espace personnel, cinq cartes initiales dans Chrome. | Volume élevé et navigation clavier sur plusieurs pages. |
| 1 · US05 · SCRUM-14 | Fiche absente, informations masquées, droit de réclamer, trois consignes via les deux ports habituels. | Coordonnées institutionnelles absentes par choix. |
| 2 · US06 · SCRUM-15 | RestitutionTest, date passée, droits, heure locale. Dans Chrome, B voit 15 h 30 et C est exclu. | Horaire ambigu au changement d’heure et report non couverts. |
| 2 · US07 · SCRUM-16 | AnnonceFilterTest, nom, description, catégorie, lieu et caractère spécial. Recherche de gourde dans Chrome. | Longueur maximale de q à définir. |
| 2 · US08 · SCRUM-17 | Java, combinaison de six critères et passage de 3 à 2 puis 1 résultat. React et Chrome, filtres au retour. React, remise à zéro. | URL comportant un filtre invalide. |
| 2 · US09 · SCRUM-18 | ReclamationCreationTest, preuve PDF identique pour A et B, 403 pour C, refus des doublons et de l’auto-réclamation. | Session expirée au clic sur le téléchargement. |
| 2 · US10 · SCRUM-19 | DecisionTest, appels simultanés 200 et 409, annulation transactionnelle, contraintes SQL. Acceptation de B et refus automatique de C. | Refus manuel à tester aussi depuis l’interface. |
| 2 · US11 · SCRUM-20 | Confirmation explicite et annulation React. Java et Chrome, répétition 409, date conservée et historique de A. | L’onglet Historique montre les restitutions de l’auteur. B retrouve ses objets dans Rendez-vous. |
| 2 · US12 · SCRUM-21 | StatistiqueTest et React, cas sans trouvaille. Chrome, 25 %, deux demandes puis zéro, 50 % après confirmation. | Mesurer le délai d’actualisation en arrière-plan. |

## 7. Problèmes et risques

| Priorité et nature | Constat | Action ou critère de correction |
|---|---|---|
| Résolu, tests | BaseIntegration bloquait 8.0.46 avant la préparation des fixtures. | Garde adaptée et renforcée. Les 17 tests passent. |
| Résolu, documentation | README ambigu sur le refus et installation 8.4, guide de premier push obsolète. | Versions et règle de demande unique clarifiées. Guide orienté vers le dépôt existant. |
| Prioritaire, risque de confidentialité | AuthContext restaure le profil au montage. Deux onglets partagent le cookie. Après déconnexion ou changement de compte, une ancienne vue peut rester affichée jusqu’au prochain contrôle. | Tester deux onglets, synchroniser l’invalidation, vider les données privées et revérifier l’identité au retour. Aucun contournement des droits serveur constaté. |
| Prioritaire, règle d’expiration | useData interroge des routes privées toutes les 30 s, même sans geste. Cela peut maintenir la session active au-delà de 45 minutes d’inactivité humaine. | Distinguer activité réseau et activité utilisateur, suspendre le rafraîchissement des onglets masqués et tester la règle choisie avec un délai court. |
| Prioritaire, démo | Le script Playwright vérifie le profil de son processus et cinq annonces. Ces conditions ne prouvent pas l’identité de la base derrière le proxy. | Exiger une cible de répétition explicite et vérifier l’instance avant la première écriture. |
| À corriger, fiabilité | useData accepte plusieurs réponses du même effet, déclenchées par focus et minuteur. Une ancienne réponse peut remplacer une plus récente. Une erreur remplace aussi le formulaire de remise affiché. | Ignorer les réponses dépassées et conserver la saisie lors d’une erreur réseau transitoire. |
| À corriger, messages | AuthContext traite un échec initial de lecture comme une absence de connexion. Conseil regroupe toutes les erreurs d’intégrité en 409. | Distinguer panne et session anonyme. Tester les entrées mal formées et éviter de présenter toute erreur SQL comme une décision concurrente. |
| À surveiller, performance | L’accueil charge la liste entière puis conserve trois cartes. Associations JPA chargées par défaut et liste complète des demandes du membre. Le traitement des preuves garde le verrou de l’annonce. | Mesurer requêtes et latence avant optimisation. Tester une liste volumineuse et des dépôts simultanés. |

## 8. Recommandations visuelles

Conserver la palette bleu marine et turquoise, les pictogrammes, la police locale et la réduction des animations déjà prévue. Les captures de la répétition montrent des cartes lisibles sur ordinateur et deux demandes comparables à 768 px. À 360 px, le taux arrive après les cinq compteurs, au-dessous du premier écran de 830 px.

1. **Tableau de bord** — Remonter le taux et son rapport « 2 sur 4 » sur mobile. Afficher l’heure de la dernière lecture réussie près d’Actualiser.
2. **Accueil et navigation** — Donner plus de place à la recherche pour les membres. Mettre les demandes à traiter en évidence dans Mon espace. Préserver l’accès direct aux deux déclarations.
3. **Annonces** — Distinguer « Sans photo » d’un échec réseau, garder le statut visible et proposer des filtres actifs retirables au clavier. Montrer aussi le chemin vers une perte depuis la liste.
4. **Formulaires** — Afficher la limite réelle configurée, distinguer les consignes de perte et de trouvaille, placer le focus sur la première erreur et confirmer clairement la planification.
5. **Décisions** — Remplacer à terme la boîte de dialogue native par une confirmation accessible indiquant l’objet, la personne et l’effet sur les autres dossiers. Tester Échap, annulation et retour du focus.

## 9. Recommandations techniques

- Réutiliser la logique de chargement dans Choix et useData. Mutualiser les règles de réclamation répétées entre recherche et détail sans faire une requête par carte. Centraliser les codes d’état Java et vérifier leur correspondance avec Ui.jsx et SQL.
- Ajouter des tests des intercepteurs Axios, du retour après connexion, des erreurs de téléchargement et des doubles clics en condition réseau lente. Limiter le nombre de requêtes d’un tableau volumineux avec pagination et projections adaptées.
- Avant toute ouverture hors du poste, remplacer les secrets partagés de démo, définir une politique de conservation des preuves, isoler les droits SQL de migration, tester sauvegarde et restauration conjointes et prévoir une analyse des PDF. La revue ne constitue pas une certification de sécurité.
- Prévoir un contrôle automatique par pull request avec une instance MySQL isolée, verify, Vitest, lint et build. Ne publier aucun rapport brut contenant des paramètres locaux.

## 10. Évolutions facultatives

Après validation du périmètre avec l’équipe, envisager la clôture d’une perte par son auteur, le report d’un rendez-vous avec information des deux personnes et un historique des objets récupérés pour le demandeur. Un rapprochement par catégorie, lieu et date pourrait ensuite suggérer des fiches sans utiliser les indices privés. Chacune de ces évolutions mérite des critères d’acceptation et ses propres tests.

## 11. Avant la soutenance

- **Indispensable** — Réserver une démo intacte, vérifier les cinq annonces, quatre photos, trois sessions indépendantes et les deux fichiers fictifs. Le taux initial attendu est 1/3, soit 33,3 %. Une publication donne 1/4 et la remise 2/4. Ne jamais réinitialiser la démo pour retrouver ces valeurs.
- **Répétition** — Suivre le [script de sept minutes](demonstration.md). Montrer pourquoi C reçoit 403 pour la preuve et pourquoi une deuxième décision reçoit 409. Préparer les captures anonymisées comme secours.
- **Évaluation** — Relier chaque ticket à son écran, sa règle métier et sa preuve de test. Préparer un diagramme de séquence de décision concurrente, un diagramme de déploiement local et un support à cinq voix. Conserver les contributions réelles.

## 12. Plan progressif proposé

| Étape | Travail | Critère pour passer à la suite |
|---|---|---|
| 1 · Recette | Paramétrer la cible Playwright et compléter les contrôles de sessions sur SCRUM-10. | Aucune écriture sur une cible ambiguë. Déconnexion propagée entre onglets et expiration vérifiée. |
| 2 · Parcours | Corriger les erreurs de rafraîchissement, de dépôt et de téléchargement. | Saisie préservée après panne, erreurs compréhensibles et preuve toujours inaccessible au tiers. |
| 3 · Interface après accord | Maquette ciblée accueil, cartes, statistiques et formulaires. | Revue clavier et mobile à 360, 768 et 1 280 px, puis validation avec les cinq étudiants. |
| 4 · Régression | Rejouer Java, React et Chrome, ajouter le parcours perte et refus manuel. | Aucun test ignoré, chiffres expliqués, absence d’erreur console et limites consignées. |
| 5 · Soutenance | Finaliser UML, rapport, diaporama et questions. | Répétition chronométrée sur une base distincte et plan de secours disponible. |

## Journal des vérifications sur Windows

| Contrôle | Résultat du 25 décembre 2026 |
|---|---|
| Maven Wrapper, JDK 21.0.8, verify | BUILD SUCCESS, JAR produit, 17/17, zéro échec, erreur ou test ignoré. Avertissement Mockito relatif à l’attachement dynamique à examiner avant une évolution du JDK. |
| MySQL Community 8.0.46 InnoDB sur 43319 | Instance neuve isolée, TLS, compte applicatif restreint. Historique du catalogue de test vérifié, V1 à V4 avec success=1. |
| npm test, lint, build | 11/11 tests Vitest, ESLint sans diagnostic et construction Vite réussie, reconstruite après correction de l’icône. |
| Chrome et Playwright 1.66.1 | JAR sur 48080 et prévisualisation du build sur 45173 avec proxy temporaire. URL du script adaptée en mémoire, assertions conservées. Premier passage interrompu par une 404 console, /favicon.ico confirmé absent. Ajout de campusfind.svg, HTTP 200. Deuxième passage intégral sur une nouvelle démo réussi, code 0 et console sans erreur. |
| Rendu | Aucun débordement horizontal détecté sur Demandes reçues et Statistiques à 360, 768 et 1 280 px. Inspection visuelle des cartes, demandes et statistiques. |

Le cache Maven initial était incomplet. Les dépendances manquantes ont été téléchargées. Playwright a été installé dans backend/target, ignoré par Git. Les ports de répétition ont permis de garder les serveurs existants ouverts. Les instances de répétition ont été arrêtées. Les fichiers de travail temporaires peuvent subsister sur disque. Les résultats Linux antérieurs restent dans [la recette](recette.md).

**Limites** — Pas de test exhaustif de chaque bouton, de vérification sur appareil mobile physique, Firefox, Safari, lecteur d’écran, charge importante ou déploiement public. Aucun examen des données personnelles existantes. Les risques déduits de la lecture du code doivent être reproduits avant d’être qualifiés de bugs confirmés.
