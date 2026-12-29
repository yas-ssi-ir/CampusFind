# CampusFind

Application d’objets perdus et trouvés pour un projet étudiant à l’ENSA d’Oujda. Elle permet de publier une annonce, de reconnaître un objet grâce à un indice privé et de suivre sa remise jusqu’à la confirmation. Les cinq annonces de départ, les personnes et les lieux sont fictifs.

**Pour la soutenance**, utilisez le profil `demo` sur un seul ordinateur avec trois profils de navigateur. Conservez les exemples `demo/gourde-bleue.jpg` et `demo/preuve-B.pdf`. La gourde sera publiée en direct.

- [Contexte et prochaine étape](docs/CONTEXTE_PROJET.md)
- [Audit initial sous Windows](docs/AUDIT_INITIAL.md)
- [Démonstration en cinq rôles](docs/demonstration.md)
- [Installation et diagnostic](#installation-sous-windows)
- [Contrat HTTP et Postman](docs/api.md)
- [Données et transactions](docs/modele-donnees.md)
- [Recette et résultats](docs/recette.md)
- [Jira, GitHub et répartition à cinq](docs/suivi.md)
- [Crédits des images](docs/credits.md)

## Architecture et versions

Le navigateur ouvre Vite sur [127.0.0.1:5173](http://127.0.0.1:5173). Axios envoie ses requêtes à `/api`. Le proxy Vite garde le chemin et les cookies et transmet la requête à [Spring Boot sur le port 8080](http://127.0.0.1:8080/api/categories). Une seule application Java utilise MySQL sur le port 3306 par défaut. Les fichiers privés résident sur disque.

| Répertoire | Contenu |
|---|---|
| `backend` | JDK 21, Spring Boot 3.5.16, Web MVC, JPA, Hibernate, Validation, Security, Flyway MySQL, Connector/J et PDFBox. Maven Wrapper 3.3.4 en mode `only-script` avec Maven 3.9.11 et somme SHA-256. Aucun Maven global requis. |
| `frontend` | Node 24, React 19.3.1, Vite 7.3.8, React Router 7.18.8, Axios 1.23.0, Bootstrap 5.3.9, Lucide, Plus Jakarta Sans et CSS local. Versions verrouillées dans `package-lock.json`. |
| `scripts` | Initialisation des bases et des privilèges, puis chargement des variables de session PowerShell. |
| `demo` | Deux fichiers à sélectionner dans les formulaires. Les quatre autres photos sont intégrées dans les ressources Java. |
| `tests-e2e` | Parcours Chromium facultatif des trois membres, sur une démo encore intacte. |
| `docs` | Contrat, diagramme, recette, démonstration, organisation et crédits. |

## Installation sous Windows

### 1. Préparer le poste

Installez un [JDK 21](https://adoptium.net/temurin/releases/?version=21), [Node.js 24](https://nodejs.org/en/download), [Git pour Windows](https://git-scm.com/download/win) et MySQL Community Server 8.0.46 (version du poste de soutenance) avec le client classique `mysql.exe`. Sélectionnez une installation locale, activez le service MySQL et conservez le mot de passe administrateur. Ajoutez les répertoires `bin` au PATH et rouvrez PowerShell. Réservez une connexion Internet au premier lancement de Maven et de npm. Les polices et images sont ensuite locales.

Vous pouvez ouvrir le dossier dans IntelliJ IDEA ou VS Code. Pour éviter les difficultés avec les espaces, utilisez un chemin simple comme `C:\Projets\campus-find`. Si votre archive est dans Téléchargements, depuis PowerShell utilisez un répertoire de destination neuf.

```powershell
$racine = Join-Path $HOME "ProjetsCampus"
New-Item -ItemType Directory -Path $racine -Force | Out-Null
Expand-Archive -LiteralPath "$HOME\Downloads\campus-find.zip" -DestinationPath $racine
Set-Location "$racine\campus-find"
java -version
javac -version
node --version
npm.cmd --version
git --version
mysql --version
Get-NetTCPConnection -State Listen -LocalPort 3306,3307,8080,5173 -ErrorAction SilentlyContinue
```

Les deux premières commandes doivent indiquer 21. Si nécessaire, positionnez `JAVA_HOME` sur le dossier du JDK et ajoutez `$env:JAVA_HOME\bin` au début de `$env:Path`. Le port 8080 et le port 5173 doivent être libres. Les commandes `npm.cmd` et `npx.cmd` évitent de dépendre de l’autorisation d’exécution de `npm.ps1`.

**Si vous utilisez XAMPP**, contrôlez le serveur réel. La version de l’exécutable client seule ne suffit pas. La commande suivante demande le mot de passe du compte administrateur, sans le mettre dans l’historique.

```powershell
$port = 3306
mysql --protocol=TCP -h 127.0.0.1 -P $port -u root -p -e "SELECT VERSION(), @@version_comment, @@port, @@default_storage_engine;"
```

Si le résultat contient MariaDB, laissez cette instance et ses bases en place. Installez MySQL 8.0.46 dans un service et un répertoire de données distincts, par exemple sur 3307 si disponible. Fixez `$port = 3307` et répétez la vérification avec le client de MySQL 8.0.46. Le résultat doit identifier MySQL 8.0.46 et InnoDB. Utilisez le même port dans toutes les étapes qui suivent. Le serveur doit autoriser les connexions TLS locales.

### 2. Créer les trois bases et un compte restreint

Depuis la **racine du projet**, dans le même terminal, ouvrez le client sur votre MySQL dédié.

```powershell
mysql --protocol=TCP -h 127.0.0.1 -P $port -u root -p
```

À l’invite `mysql>`, vérifiez d’abord les noms. Si une base homonyme contient déjà des données étrangères au projet, ou si le compte existe pour une autre application, utilisez une instance distincte. Ne réutilisez jamais une base métier pour les tests.

```sql
SHOW DATABASES LIKE 'campusfind%';
SELECT User, Host FROM mysql.user WHERE User = 'campusfind';
```

Sur l’instance dédiée, tapez ces commandes du client MySQL. Les lignes `SOURCE` se terminent par un retour à la ligne.

```text
SOURCE scripts/init.sql
SOURCE scripts/droits.sql
SHOW GRANTS FOR 'campusfind'@'127.0.0.1';
EXIT
```

Le second fichier produit un **mot de passe MySQL aléatoire affiché une seule fois**. Copiez la valeur de la colonne du mot de passe dans un gestionnaire de mots de passe. Ne copiez ni séparateur ni espace de présentation. Le compte `campusfind` pourra créer et faire évoluer les tables des trois bases, lire, insérer et mettre à jour les lignes. La suppression de lignes n’est accordée que pour les tests. Un nouvel appel ne change pas le mot de passe d’un compte existant. Flyway applique V1 à V4 au premier démarrage de chaque profil. Ne réimportez pas manuellement ces migrations.

### 3. Terminal A · Démarrer le serveur

À la racine extraite, lancez le script de configuration dans votre PowerShell courant. Entrez d’abord le mot de passe MySQL généré. Choisissez ensuite votre propre mot de passe de démonstration, différent du premier, avec au moins 12 caractères et au plus 72 octets. Ce secret local est commun aux trois comptes fictifs.

```powershell
Set-Location "$HOME\ProjetsCampus\campus-find"
$port = 3306
.\scripts\session.ps1 -Profil demo -Port $port
Set-Location .\backend
.\mvnw.cmd -version
.\mvnw.cmd spring-boot:run
```

Adaptez `$port` si vous avez choisi 3307. Laissez ce terminal ouvert. Attendez le message de démarrage de `CampusFindApplication` et la fin du chargement des exemples. Utilisez `Ctrl+C` pour arrêter. Lors d’un redémarrage dans le même terminal, relancez simplement `.\mvnw.cmd spring-boot:run` depuis `backend`.

**Si Windows empêche l’exécution du script**, saisissez directement ces commandes dans le terminal A avant Maven. Elles n’enregistrent pas les secrets dans un fichier.

```powershell
$env:SPRING_PROFILES_ACTIVE = "demo"
$env:CF_DB_USER = "campusfind"
$env:CF_DB_PORT = "3306"
$env:CF_DB_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Mot de passe MySQL" -AsSecureString)).Password
$env:CF_DEMO_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Mot de passe des comptes fictifs" -AsSecureString)).Password
```

### 4. Terminal B · Ouvrir l’interface

```powershell
Set-Location "$HOME\ProjetsCampus\campus-find\frontend"
npm.cmd ci
npm.cmd run dev
```

Ouvrez [CampusFind](http://127.0.0.1:5173). Utilisez cette même adresse pour toutes les fenêtres. La seule commande nécessaire aux démarrages suivants dans ce dossier est `npm.cmd run dev`, sauf si le fichier de verrouillage a changé. Le serveur React relaie l’API. N’ouvrez pas `index.html` par double-clic.

| Compte de démonstration | E-mail | Fonction dans la présentation |
|---|---|---|
| A · Amal B. | `a@example.test` | Publie la gourde, choisit B, organise la remise et la confirme. |
| B · Bilal R. | `b@example.test` | Filtre, réclame et dépose la preuve privée. |
| C · Chaïma S. | `c@example.test` | Dépose une demande concurrente et vérifie son refus. |

Ces comptes sont créés au premier chargement avec BCrypt. Modifier la variable ensuite ne change pas les empreintes enregistrées. Réutilisez le mot de passe choisi au premier lancement. En cas d’oubli, préférez une nouvelle instance de démonstration et gardez vos anciennes données. Aucun compte réel n’est nécessaire et il n’y a pas d’inscription publique.

### 5. Profils et fichiers

| Variable | Effet |
|---|---|
| `SPRING_PROFILES_ACTIVE` | Un seul profil à la fois. `dev` par défaut donne `campusfind_dev`, `test` donne `campusfind_test`, `demo` donne `campusfind_demo`. |
| `CF_DB_USER`, `CF_DB_PASSWORD`, `CF_DB_PORT` | Utilisateur local, mot de passe obligatoire et port. Valeurs par défaut du nom et du port égales à `campusfind` et `3306`. |
| `CF_DEMO_PASSWORD` | Obligatoire en démo. En développement, si renseigné, crée seulement les trois membres. Aucun chargement de démonstration dans les tests. |
| `CF_STORAGE` | Dossier de base facultatif. Par défaut `$HOME\.campusfind`. Le serveur ajoute le profil, par exemple `$HOME\.campusfind\demo`. Conservez la base et ce dossier ensemble pour retrouver les photos et preuves. |
| `CF_MAX_MB` | 5 par défaut, entier de 1 à 20. Limite totale de requête de 24 Mo. Photos PNG/JPEG au plus 20 mégapixels. Preuves PNG/JPEG ou PDF lisible non protégé. |
| `CF_HTTPS` | `false` pour HTTP local. Positionner à `true` si un frontal HTTPS est configuré. Session serveur inactive après 45 minutes, cookie HttpOnly et SameSite=Lax. |

`.env.example` récapitule les paramètres. Spring Boot les reçoit par l’environnement. Ouvrir un terminal neuf permet de changer de secrets. Le script de session conserve ceux déjà définis. Les fichiers utilisateurs sont stockés hors du dépôt avec un nom aléatoire. Aucun identifiant MySQL ne doit figurer dans le frontend. Le projet est configuré pour une démonstration locale, avec écoute sur `127.0.0.1`.

## Lancer les tests

Dans un **nouveau terminal**, depuis la racine, contrôlez la cible MySQL. Le jeu de test est réservé aux essais automatisés. Les fixtures y sont recréées entre méthodes. Un garde-fou refuse les autres catalogues, les versions autres que MySQL 8.0.46 et 8.4.x, les contrôles SQL désactivés et les membres étrangers aux fixtures. Les essais fonctionnent sans utiliser les données de `demo`.

```powershell
Set-Location "$HOME\ProjetsCampus\campus-find"
.\scripts\session.ps1 -Profil test -Port 3306
$env:SPRING_PROFILES_ACTIVE
mysql -h 127.0.0.1 -P $env:CF_DB_PORT -u campusfind -p campusfind_test -e "SELECT DATABASE(), VERSION();"
Set-Location .\backend
.\mvnw.cmd test
.\mvnw.cmd verify
Set-Location ..\frontend
npm.cmd ci
npx.cmd vitest run
npm.cmd run lint
npm.cmd run build
```

Arrêtez Vite avant `npm.cmd ci` si son terminal est ouvert. Le contrôle `verify` rejoue les tests Java. Le nombre de tests distincts ne double donc pas. Les rapports Java se trouvent dans `backend\target\surefire-reports`. Le scénario automatisé sur navigateur est décrit dans [la recette](docs/recette.md).

## Règles appliquées dans cette version

- Tous les membres ont les mêmes droits de base. L’auteur d’une annonce ne peut pas la réclamer. Une perte reste en recherche indépendamment des objets restitués.
- Chaque personne peut réclamer une trouvaille disponible une seule fois. Un refus ne permet pas de soumettre une deuxième demande. Une acceptation réserve l’objet et refuse les autres demandes en attente. Seuls les deux participants ont accès au rendez-vous. L’auteur décide, planifie puis confirme effectivement la remise.
- L’heure de rendez-vous est celle du Maroc. La confirmation est possible dès que la remise est planifiée pour permettre une remise anticipée. Confirmez uniquement après l’échange physique. Les objets rendus restent consultables.
- Les chiffres prennent en compte tout le campus. Le taux divise les trouvailles restituées par toutes les trouvailles, réservées et restituées comprises. Il vaut « Non applicable » sans trouvaille. Le tableau se recharge au retour sur la page, au retour du focus, toutes les 30 secondes et avec « Actualiser ».

## Diagnostic rapide

Dans un troisième terminal PowerShell, avec les deux serveurs ouverts, comparez les résultats.

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/categories
Invoke-RestMethod http://127.0.0.1:5173/api/categories
mysql -h 127.0.0.1 -P 3306 -u campusfind -p campusfind_demo -e "SELECT VERSION(), DATABASE(); SELECT version,success FROM flyway_schema_history; SELECT COUNT(*) FROM annonces;"
```

| Symptôme | Action |
|---|---|
| Échec MySQL ou « Access denied » | Vérifiez service, port, compte SQL, mot de passe et certificats TLS locaux. Le mot de passe de connexion à l’application est distinct. |
| MySQL répond, 8080 échoue | Lisez la première erreur du terminal A. Vérifiez le JDK et les droits de migration. Ne modifiez aucune migration appliquée. |
| 8080 répond, 5173 échoue | Vérifiez le terminal B et `frontend/vite.config.js`. Relancez Vite depuis `frontend` et libérez le port 5173. |
| 401 ou 403 dans l’espace privé | Vérifiez la session, l’adresse du navigateur, les cookies et le rôle sur cet objet. Reconnectez-vous si la session a expiré. |
| La photo est absente après déplacement | Restaurez le répertoire de stockage du même profil ou revenez au chemin utilisé pendant la publication. |
| Le compteur ne part pas de cinq | Vérifiez le profil et l’historique. Le chargeur ne supprime rien lors d’un redémarrage. Une instance MySQL neuve sur un autre port permet une répétition intacte. |

## Partager à cinq

Le [dépôt CampusFind](https://github.com/yas-ssi-ir/CampusFind) existe déjà sur GitHub. Le premier push a été confirmé. Chaque membre clone la même base de code, crée ses propres bases locales et travaille sur une branche de ticket. [Le guide GitHub](docs/suivi.md) donne les commandes et la procédure de revue. Les données MySQL, les secrets, les sessions et les fichiers importés restent locaux.
