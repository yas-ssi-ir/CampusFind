# Recette de CampusFind

## Résultats de la livraison

Sur une copie extraite du projet, **17 tests Java sur 17** et **11 tests React sur 11** ont réussi. Le parcours complet dans Chromium a ensuite réussi avec trois sessions et le vrai serveur. Le second passage Java effectué par `verify` reprend les mêmes 17 tests. Le total est donc de 28 tests automatisés distincts, auxquels s’ajoutent les essais sur navigateur.

Environnement utilisé le 24 décembre 2026 sous Linux, avec OpenJDK 21, Maven 3.9.11, Spring Boot 3.5.16, serveur MySQL 8.4.13 InnoDB, Node.js 24, npm 11, Vite 7.3.8, Vitest 4.1.12, Playwright Python 1.62.0 et Chromium 141. Les serveurs ont écouté sur 127.0.0.1. Les tests JPA et les transactions concurrentes ont employé MySQL. Les tests de composants isolés ont simulé les réponses HTTP.

| Vérification | Exécution et résultat observé | État |
|---|---|---|
| Préparation | `scripts/init.sql` puis `scripts/droits.sql` sur une nouvelle instance. Les trois bases étaient visibles avec le compte limité. | Réussi |
| Migrations | Sur `campusfind_test` vide, Flyway a appliqué les quatre migrations jusqu’à V4. Hibernate a validé les entités. | Réussi |
| Maven depuis `backend` | `./mvnw test` puis `./mvnw verify` avec profil test et cache Maven local. Deux fins `BUILD SUCCESS`, 0 échec, 0 erreur et 0 test ignoré. JAR Spring créé. | Réussi |
| Interface depuis `frontend` | `npm ci` a installé 374 paquets. `npm run lint` sans erreur, `npx vitest run` avec 11 réussites, `npm run build` avec génération de `dist`. | Réussi |
| Installation extraite | Nouvelle copie des sources sans dépendances ni sorties de compilation. MySQL neuf, installation npm, suites Java et React et `tests-e2e/parcours.py`. Résultat final « DÉMONSTRATION RÉUSSIE », console vide. | Réussi |
| Relance | Redémarrage avec le wrapper et `spring-boot:run`, même instance et stockage. Six annonces, cinq photos, deux remises, taux de 50 %. Pas de doublon. | Réussi |
| PowerShell | Chargement des profils `demo` et `test` avec PowerShell 7.4.22 sous Linux, paramètres déjà fournis, ports 3307 et 3306. | Réussi |
| Windows natif | `mvnw.cmd`, saisie interactive des secrets sous Windows et installation sur le poste de l’équipe. | Non exécuté |
| Autres environnements | Safari, Firefox, lecteurs d’écran, charge importante, serveur HTTPS public, GitHub et Jira distants. | Non exécuté |

Les dépendances Maven ont transité par un cache temporaire de Maven Central pour s’adapter à la connexion de l’environnement. Le dépôt ne dépend pas de ce cache. Les commandes Windows normales figurent dans le [README](../README.md). Un premier téléchargement Windows hors cache n’a pas été testé.

## Scénarios par ticket

| Ticket | Précondition et action | Attendu | Observé et état |
|---|---|---|---|
| Intégration initiale | En développement, lire les catégories par Vite, changer temporairement le nom dans MySQL puis actualiser, restaurer et arrêter l’API. | Le sélecteur suit la base et gère la panne. | « Accessoires », « Essai dynamique », « Accessoires », puis « Serveur indisponible » et bouton de reprise. Réussi. |
| US01 · SCRUM-10 | Visiteur vers formulaire privé, connexion, rechargement, déconnexion ou suppression du cookie. Tester aussi secret erroné et absence de CSRF. | Revenir au formulaire, puis bloquer les appels sans droits. | Retour à la déclaration, profil restauré, redirection après perte du cookie, réponses 401 et 403 prévues. Réussi. |
| US02 · SCRUM-11 | A déclare une trouvaille JPEG. Envoyer aussi date future, catégorie absente, faux JPEG et fichier trop grand. Annuler une transaction avec fichier. | Initialiser le statut, rejeter les erreurs et nettoyer le fichier annulé. | Photo relue par B après relance, statut DISPONIBLE, réponses 400, aucun fichier orphelin dans le test. Réussi. |
| US03 · SCRUM-12 | Dans un second profil, B déclare une écharpe sans photo et tente de changer les champs imposés. | EN_RECHERCHE, bon auteur et image de remplacement. | La fiche de B et les tests de champs imposés confirment ces règles. Réussi. |
| US04 · SCRUM-13 | A et B ouvrent les deux fiches puis leur espace. Tester séparément une liste vide. | Liste commune, espace filtré et état vide lisible. | A retrouve sa gourde, B son écharpe. Les deux voient les deux fiches. Liste vide traitée. Réussi. |
| US05 · SCRUM-14 | Comparer les droits de A et B, ouvrir les consignes et demander une fiche absente. | Pas d’e-mail, de preuve ou d’action de réclamation pour l’auteur. Erreur 404 pour un identifiant absent. | Droit conditionnel vérifié, trois consignes affichées et 404 attendu. Réussi. |
| US07 · SCRUM-16 | Dans la base de test, créer deux trouvailles et une perte contenant « Gourde ». Chercher aussi par description, catégorie et lieu. | Trois gourdes et correspondances dans les quatre champs. | 3 résultats, recherche multicritère valide, caractère spécial traité littéralement. Réussi. |
| US08 · SCRUM-17 | Restreindre aux trouvailles puis à la bibliothèque, tester tous les critères, le retour, l’absence de résultat et la remise à zéro. | 3 puis 2 puis 1 élément. URL restaurée. | Comptes confirmés par MockMvc, retour et remise à zéro vérifiés dans React et Chromium. Réussi. |
| US09 · SCRUM-18 | B joint le PDF et C dépose sa propre demande. Essayer accès tiers, doublon après refus, perte, propre objet et faux PDF. | A et B lisent le PDF, C reçoit 403. Rejet des demandes illicites. | PDF identique pour A et B, 403 pour C. Doublon et perte rejetés, faux PDF rejeté. Réussi. |
| US10 · SCRUM-19 | Deux demandes en attente. Deux requêtes MockMvc simultanées déclenchées par une barrière, refus seul, violation directe des contraintes et panne avant commit. | Un seul succès et un seul conflit, intégrité SQL et annulation totale sur panne. | HTTP 200 et 409, une acceptation et une remise. Refus seul sans réservation. FK, double demande et double acceptation bloquées. Après panne, deux demandes en attente et zéro remise. Réussi. |
| US06 · SCRUM-15 | A propose un rendez-vous futur. Contrôler une date passée, le rôle de C et la vue de B. | Heure locale identique chez A et B, données absentes pour C. | 15 h 30 affiché chez B, date passée rejetée, remise absente pour C et confirmation de C interdite. Réussi. |
| US11 · SCRUM-20 | Confirmer avant planification, puis comme B. A confirme après planification et répète. Envoyer une demande tardive. | Seule la confirmation valide prend effet. | 409 avant planification, 403 pour B, une remise terminée, répétition et nouvelle demande en conflit 409. Date effective inchangée et objet dans l’historique. Réussi. |
| US12 · SCRUM-21 | Base vide puis scénario réel des six annonces. Comparer avant et après acceptation, rendez-vous et confirmation. | Sans trouvaille, taux non applicable. La réservation ne compte pas comme remise. | Taux nul au sens JSON sur base vide, puis 25 %, 25 %, 25 % et 50 % dans le parcours. Deux demandes en attente puis zéro. Réussi. |

## Rapport Java par classe

Les lignes ci-dessous proviennent des rapports XML Surefire de `verify` exécuté sur la copie extraite. Seuls les noms, compteurs et durées ont été repris pour exclure les chemins système et paramètres d’environnement.

| Classe | Tests | Échecs | Erreurs | Ignorés | Durée en secondes |
|---|---:|---:|---:|---:|---:|
| AnnonceCreationTest | 4 | 0 | 0 | 0 | 2.01 |
| AnnonceFilterTest | 1 | 0 | 0 | 0 | 0.627 |
| AnnonceLectureTest | 1 | 0 | 0 | 0 | 0.512 |
| DecisionTest | 4 | 0 | 0 | 0 | 1.629 |
| ReclamationCreationTest | 2 | 0 | 0 | 0 | 1.952 |
| RestitutionTest | 1 | 0 | 0 | 0 | 1.119 |
| SessionTest | 2 | 0 | 0 | 0 | 0.934 |
| StatistiqueTest | 2 | 0 | 0 | 0 | 21.45 |

## Rendu et essais en navigateur

- Contrôle à 360, 768 et 1 280 pixels pour l’accueil, le formulaire d’annonce, la liste, les demandes reçues et le tableau de bord. Largeur du document égale à celle de la fenêtre dans ces essais. Vérification visuelle de l’accueil, des cartes et des graphiques.
- Touche Tab vers le lien d’évitement « Aller au contenu », contour visible de 3 px et recherche validée par Entrée. Vérification des libellés et du rattachement de l’erreur de justification au champ. Le contrôle ne remplace pas un audit complet d’accessibilité.
- Le scénario avec les trois membres a produit 6 annonces, 2 pertes, 4 trouvailles et 2 objets restitués. Électronique 3, Accessoires 2, Documents 1. Les trois lieux ont chacun 2 annonces.
- Les essais négatifs ont provoqué des réponses HTTP intentionnelles, dont la fiche absente 404. La console du parcours nominal et celle de la relance étaient vides.

## Rejouer le parcours automatisé sur Windows

Cette procédure est facultative. Python et Playwright ne sont nécessaires que pour automatiser le navigateur. Le scénario publie réellement la gourde et confirme la remise. **Utilisez une base de répétition dédiée**, avec cinq annonces initiales et aucune répétition déjà faite. Le script vérifie le profil déclaré et le nombre initial d’annonces. Il ne réinitialise rien.

1. Démarrez le serveur en profil `demo` sur cette instance de répétition et Vite sur 5173. Vérifiez dans le terminal du serveur la base active. L’automate utilise les mêmes adresses HTTP que le navigateur.
2. Ouvrez un troisième PowerShell. À la racine du dépôt, saisissez le même secret fictif que celui utilisé par les membres de répétition. Aucun secret SQL n’est nécessaire dans ce troisième terminal.

```powershell
Set-Location "$HOME\ProjetsCampus\campus-find"
$env:SPRING_PROFILES_ACTIVE = "demo"
$env:CF_DEMO_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Mot de passe des membres de repetition" -AsSecureString)).Password
py -3.12 -m venv .venv-e2e
.\.venv-e2e\Scripts\python.exe -m pip install -r .\tests-e2e\requirements.txt
.\.venv-e2e\Scripts\python.exe -m playwright install chromium
.\.venv-e2e\Scripts\python.exe .\tests-e2e\parcours.py
```

3. Le script ouvre trois contextes Chromium isolés. Vérifiez le message « DÉMONSTRATION RÉUSSIE », la console vide et le code de sortie 0. Pour une démonstration manuelle, suivez le [déroulé de soutenance](demonstration.md).

## Incidents résolus et avertissements

| Incident initial | Correction et nouvelle vérification |
|---|---|
| Compilation Java échouée avec l’installation incomplète du poste de test. | JDK 21 complet installé pour les essais, puis compilation et packaging réussis. |
| Impossible d’attacher dynamiquement l’agent Mockito. | Sélection du moteur de sous-classes Mockito dans les ressources de test. Les huit classes Java sont exécutées, aucun test ignoré. |
| Deux tests React vérifiaient la redirection avant la fin de la navigation. | Attente du changement d’adresse effectif, puis 11 tests réussis. |
| À l’ouverture anonyme, la restauration directe du profil causait des réponses 401 dans la console. | Le jeton retourne aussi l’indicateur de connexion. Le profil est demandé seulement en présence d’une session. Nouvelle exécution sans erreur de console. |

La version de Flyway gérée par Spring Boot signale que MySQL 8.4 dépasse sa version annoncée comme testée. La création et la validation des quatre migrations ont réussi sur le serveur 8.4.13 utilisé ici. npm signale également la fin de prise en charge d’ESLint 9.39.5 et un avertissement sur le script d’installation d’esbuild. Le contrôle de style et la compilation Vite ont réussi avec le verrou fourni. Ces points sont à revoir lors d’une mise à jour des dépendances.
