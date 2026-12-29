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

- Après rechargement d’Infos campus, appuyer sur Tab puis Entrée. Le lien « Aller au contenu » doit placer le focus dans la zone principale. En changeant de page, vérifier le titre de l’onglet et la position du focus. Le titre ne doit contenir ni la recherche ni le nom de l’objet.
- Dans Annonces, fermer les suggestions et vérifier le retour au champ de recherche. Fermer les filtres avec Échap et vérifier le retour au bouton Filtres. Lancer une recherche avec Entrée, appliquer un filtre, changer de type puis effacer les critères. À chaque étape, le focus doit rejoindre le nombre de résultats.
- En présence de plusieurs erreurs de validation du serveur, modifier un champ ou retirer la pièce refusée. Vérifier que les autres erreurs restent visibles. Lors d’une confirmation de remise, le focus doit arriver sur « Annuler ». Échap et le bouton Annuler doivent revenir à « Confirmer la remise » sans envoyer la confirmation.
- Avec le stockage local bloqué et les cookies de session autorisés, ouvrir une demande fictive, se déconnecter dans un autre onglet puis revenir. Vérifier que la connexion remplace la demande dès la réponse du serveur. Tester séparément l’expiration en laissant une session ouverte sans activité pendant la durée prévue.

- Ouvrir Infos campus sans connexion. Vérifier les deux liens de déclaration et les consignes. Au clavier, ouvrir une autre question avec Entrée et vérifier que la précédente se referme. Le lien « Voir les objets trouvés » doit conduire le visiteur à la connexion. Vérifier le retour vers les annonces filtrées une fois connecté.
- Avec une session, ouvrir Statistiques. Le taux correspond aux objets restitués parmi les trouvailles. Sans trouvaille, l’écran indique « Non applicable ». Tester Actualiser et vérifier que l’heure de Casablanca s’affiche après la réponse. Vérifier les liens vers les annonces, les pertes, les trouvailles et les restitutions. Comparer le nombre de résultats d’une catégorie et d’un lieu avec les barres correspondantes. Le compteur des demandes en attente concerne tout le campus.
- Pour ces deux pages, vérifier les largeurs 320, 390, 627, 628, 768 et 1 280 px et le menu en mode tactile. Lancer le parcours complet uniquement sur la répétition isolée décrite plus bas.

- Pour les trois formulaires de la phase 4, vérifier les largeurs 320, 390, 627, 628, 768 et 1 280 px. Jusqu’à 627 px, les champs se suivent sur une colonne. Au-dessus, vérifier l’alignement entre le texte et le dépôt. Dans Chrome tactile à 390 × 844, contrôler le retrait de la photo, le changement de formulaire et le retour d’une réclamation vers la liste filtrée.
- Soumettre une déclaration vide, corriger les cinq champs, essayer une date future et vérifier le compteur de description. Pour une trouvaille, retirer puis remettre la photo. Couper une fois l’envoi avant qu’il atteigne l’API. Vérifier le message, les saisies et la photo avant de renvoyer. Si le serveur a pu enregistrer la demande, vérifier d’abord son résultat dans l’espace personnel.
- Réclamer une trouvaille d’un autre membre. Comparer le nom, la photo, le lieu et la date à la fiche. Vérifier les compteurs et le retrait du justificatif fictif. Après interruption, vérifier que le message, l’indice et le fichier sont conservés dans le formulaire ouvert. Contrôler l’accès à la preuve pour les deux participants et le refus pour le tiers.

- Contrôle à 360, 768 et 1 280 pixels pour l’accueil, le formulaire d’annonce, la liste, les demandes reçues et le tableau de bord. Largeur du document égale à celle de la fenêtre dans ces essais. Vérification visuelle de l’accueil, des cartes et des graphiques.
- Touche Tab vers le lien d’évitement « Aller au contenu », contour visible de 3 px et recherche validée par Entrée. Vérification des libellés et du rattachement de l’erreur de justification au champ. Le contrôle ne remplace pas un audit complet d’accessibilité.
- Le scénario avec les trois membres a produit 6 annonces, 2 pertes, 4 trouvailles et 2 objets restitués. Électronique 3, Accessoires 2, Documents 1. Les trois lieux ont chacun 2 annonces.
- Les essais négatifs ont provoqué des réponses HTTP intentionnelles, dont la fiche absente 404. La console du parcours nominal et celle de la relance étaient vides.

## Rejouer le parcours automatisé sur Windows

Attendre la fin de la compilation avant de démarrer le serveur de répétition. Ne pas relancer la compilation pendant les essais, car Vite remplace le contenu de `frontend/dist` et une navigation peut alors recevoir une erreur 404.

Python et Playwright servent à piloter Chrome ou Chromium. Le parcours écrit réellement une annonce et une remise. Utiliser exclusivement une **instance MySQL de répétition neuve**, avec les schémas et droits du README, un port dédié autre que 3306 ou 3307 et un stockage distinct. Ne jamais pointer le proxy de répétition sur le serveur de soutenance.

Le marqueur CAMPUS_REPETITION est un UUID de corrélation sans valeur d’authentification. Il est transmis au serveur et au script. Le serveur doit utiliser le profil demo, le catalogue campusfind_demo et un port MySQL de répétition. Le script vérifie le marqueur après connexion, puis à nouveau avant la publication, et exige cinq annonces. Ce contrôle complète la vérification de la cible, il ne transforme pas une démo existante en copie jetable.

**Terminal A** depuis la racine. Exemple avec une instance MySQL dédiée déjà préparée sur 43319. Vérifier son identité avant de démarrer Spring. Les chemins de stockage changent pour chaque nouvelle instance.

```powershell
.\scripts\session.ps1 -Profil demo -Port 43319
$env:CAMPUS_REPETITION = [guid]::NewGuid().ToString()
$env:CAMPUS_REPETITION
$env:SERVER_PORT = '48080'
$env:CF_STORAGE = Join-Path $env:TEMP $env:CAMPUS_REPETITION
Set-Location backend
.\mvnw.cmd spring-boot:run
```

**Terminal B** depuis la racine. Cette prévisualisation garde le serveur habituel sur 5173 indépendant.

```powershell
Set-Location frontend
$env:CF_E2E_PORT = '45173'
$env:CF_E2E_API_PORT = '48080'
npm.cmd run build
if ($LASTEXITCODE -eq 0) { npm.cmd run preview }
```

**Terminal C** depuis la racine. Utiliser l’UUID de A et le secret fictif de la répétition. La création de l’environnement Python et l’installation ne sont nécessaires qu’une fois.

```powershell
$env:SPRING_PROFILES_ACTIVE = 'demo'
$env:CF_E2E_PORT = '45173'
$env:CAMPUS_REPETITION = Read-Host 'UUID de la répétition'
$env:CF_DEMO_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'Secret des membres fictifs' -AsSecureString)).Password
py -3 -m venv .venv-e2e
.\.venv-e2e\Scripts\python.exe -m pip install -r tests-e2e/requirements.txt
.\.venv-e2e\Scripts\python.exe -m playwright install chromium
.\.venv-e2e\Scripts\python.exe tests-e2e/parcours.py
```

Le scénario ouvre deux onglets dans le même contexte pour vérifier l’effacement des signes privés, le passage de A à B, la déconnexion dans l’autre sens et la perte de cookie au retour sur un formulaire. Il poursuit avec trois contextes indépendants pour la démonstration. Attendre le code de sortie 0 et une console vide. Arrêter les deux serveurs de répétition avec Ctrl+C. Ne pas réinitialiser les données pour rejouer le parcours.

### Contrôles des parcours métier dans Chrome

Le scénario interrompt une requête à la fois dans Playwright. Les erreurs réseau attendues sont associées aux URL effectivement interrompues. Une erreur de console inattendue fait échouer le parcours. Les écritures interrompues avant transmission exigent un nouveau clic. Si une réponse est perdue après traitement, vérifier Mes annonces, Mes demandes ou Rendez-vous avant de renvoyer la commande.

| Écran | Actions et résultats à vérifier |
|---|---|
| Accueil et recherche | Rechercher « calculatrice » en visiteur, se connecter et retrouver le résultat. Vérifier les trois annonces, ouvrir la première et revenir à l’accueil. Contrôler les largeurs 320, 390, 768 et 1 280 px. |
| Connexion et en-tête | Vérifier les champs vides, afficher et masquer le mot de passe. Une connexion directe ouvre Mes annonces. Depuis une page protégée, reprendre la page demandée avec ses filtres. Se déconnecter par l’avatar des deux côtés. Sur ordinateur, ouvrir Déclarer, fermer avec Échap et contrôler le retour du focus. |
| Espace personnel | Vérifier les annonces de A et les deux demandes en attente pour la gourde. Contrôler les largeurs de 320, 390, 670, 671, 768 et 1 280 px. Le sélecteur mobile remplace les cinq onglets jusqu’à 670 px. Ouvrir le raccourci vers les demandes reçues. Après remise, retrouver l’objet dans Historique. |
| Émulation tactile dans Chrome | Avec une fenêtre de 390 × 844, toucher J’ai trouvé en visiteur, se connecter, revenir par le logo, ouvrir l’aide et les menus. Ouvrir Mes demandes depuis l’avatar et parcourir les quatre autres rubriques avec le sélecteur. Rechercher Clés avec la loupe, se déconnecter et tester la connexion directe. |
| Liste et recherche | Sur la liste, alterner Tous, Perdus et Trouvés. Chercher « calculatrice », vérifier les suggestions puis valider. Effacer la recherche. Avec une saisie sans correspondance, vérifier le message et la possibilité de revenir à toute la liste. |
| Filtres et retour | Chercher « gourde », ouvrir Filtres, choisir Trouvés et Bibliothèque. Vérifier le compteur puis valider par Entrée. Ouvrir la fiche puis revenir aux annonces avec les mêmes critères. Réinitialiser dans le panneau puis annuler avec Échap. Les critères appliqués restent en place et le bouton Filtres reprend le focus. Vérifier aussi la catégorie, le statut, la date de l’événement et le retrait d’un seul critère. |
| Fiche et téléphone | Ouvrir les clés depuis la recherche tactile, revenir aux annonces et choisir Cafétéria. Appliquer puis tout effacer. Vérifier photos et absence de photo, statuts, consignes et action selon les droits. Contrôler la liste à 320, 390, 627, 628, 768 et 1 280 px, puis les suggestions, les filtres et la fiche à 320, 390, 768 et 1 280 px. |
| Publication | Depuis les annonces, ouvrir Déclarer puis J’ai trouvé. Réessayer les catégories, retirer puis joindre une photo et publier après interruption. |
| Demande | Retirer puis joindre la preuve, masquer la saisie si la session ne peut être vérifiée, réessayer, retrouver les champs et le fichier pour le même compte, envoyer après interruption. |
| Justificatif | Dans Mes demandes chez B, déplier la fiche de la gourde. Interrompre le téléchargement puis télécharger à nouveau chez B et chez A dans Demandes reçues. Comparer les octets au PDF fictif et vérifier HTTP 403 chez C. Les réponses 404 et les fichiers illisibles sont aussi couverts par les tests automatisés de composants. |
| Décisions | Dans la fiche de B, cliquer sur Accepter puis Échap. Vérifier le retour du focus, rouvrir et choisir Accepter et réserver. Contrôler le refus automatique de C. Après le bilan, annuler puis confirmer un refus manuel pour la calculatrice. Vérifier le maintien de la seconde demande et l’absence de nouvelle remise. |
| Rendez-vous | Réessayer la lecture après panne, contrôler date et lieu, planifier après une interruption, ouvrir puis annuler la confirmation, enfin confirmer la remise. |
| Statistiques | Actualiser avec le bouton et contrôler la nouvelle réponse de l’API. Vérifier les répartitions et le taux. |

**Attention au jeu final.** Le bilan de soutenance reste à six annonces et 50 %. Le script poursuit ensuite les essais sur la calculatrice et publie une écharpe perdue sans photo depuis le menu mobile. Cette instance finit donc avec sept annonces et une demande en attente. La réserver aux tests.

## Incidents résolus et avertissements

| Incident initial | Correction et nouvelle vérification |
|---|---|
| Compilation Java échouée avec l’installation incomplète du poste de test. | JDK 21 complet installé pour les essais, puis compilation et packaging réussis. |
| Impossible d’attacher dynamiquement l’agent Mockito. | Sélection du moteur de sous-classes Mockito dans les ressources de test. Les huit classes Java sont exécutées, aucun test ignoré. |
| Deux tests React vérifiaient la redirection avant la fin de la navigation. | Attente du changement d’adresse effectif, puis 11 tests réussis. |
| À l’ouverture anonyme, la restauration directe du profil causait des réponses 401 dans la console. | Le jeton retourne aussi l’indicateur de connexion. Le profil est demandé seulement en présence d’une session. Nouvelle exécution sans erreur de console. |

La version de Flyway gérée par Spring Boot signale que MySQL 8.4 dépasse sa version annoncée comme testée. La création et la validation des quatre migrations ont réussi sur le serveur 8.4.13 utilisé ici. npm signale également la fin de prise en charge d’ESLint 9.39.5 et un avertissement sur le script d’installation d’esbuild. Le contrôle de style et la compilation Vite ont réussi avec le verrou fourni. Ces points sont à revoir lors d’une mise à jour des dépendances.
