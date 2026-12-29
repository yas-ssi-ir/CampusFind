# API CampusFind · guide de test

Utilisez `http://127.0.0.1:8080/api` dans Postman. Toutes les routes des tableaux sont **relatives à ce préfixe**. Exemple complet `GET http://127.0.0.1:8080/api/categories`. Le navigateur passe par `http://127.0.0.1:5173/api`. Les exemples avec les identifiants 6, 2 et 3 supposent une base de démonstration neuve. Reprenez toujours les numéros réellement renvoyés.

## Session avec Postman

1. Créez un environnement local avec `baseUrl` égal à `http://127.0.0.1:8080/api`. Gardez les cookies de Postman activés. Ne mélangez pas `localhost` et `127.0.0.1`.
2. Faites `GET {{baseUrl}}/auth/csrf`. Dans le script après réponse de cette requête, enregistrez les deux valeurs localement.

```js
const csrf = pm.response.json()
pm.environment.set("csrfHeader", csrf.headerName)
pm.environment.set("csrfValue", csrf.token)
```

3. Ajoutez l’en-tête `{{csrfHeader}}` de valeur `{{csrfValue}}` à chaque POST et PATCH, connexion, déconnexion et formulaires multipart compris. Pour le login, choisissez `x-www-form-urlencoded`. Utilisez l’e-mail dans le champ `username`, puis `password` avec le secret de démonstration saisi au démarrage. Postman conservera `JSESSIONID`. Ne publiez ni cookie, ni secret, ni environnement renseigné.
4. Redemandez le jeton après connexion et après déconnexion. Contrôlez l’identité avec `GET /auth/me` avant d’envoyer une commande. Pour changer d’utilisateur, déconnectez-vous puis recommencez. Des onglets Postman peuvent partager les mêmes cookies.
5. Pour les annonces et demandes, choisissez `form-data`. Donnez le type File uniquement à `photo` ou `preuve`. Laissez Postman construire la frontière multipart. Pour les objets JSON, utilisez `raw` et `application/json`. Les téléchargements de preuves sont des pièces jointes.
6. Les dates d’événement suivent `AAAA-MM-JJ`. Une date de rendez-vous inclut une heure et un décalage ISO 8601. Le serveur normalise en UTC puis renvoie l’heure d’`Africa/Casablanca`. L’heure affichée peut donc différer de celle de la requête pour un même instant.

## Inactivité et répétition

À la connexion, le serveur initialise une échéance liée au délai de la session HTTP (45 minutes par défaut). Une requête authentifiée peut porter `X-Campus-Activite: 1` pour signaler une action. Le frontend le fait lors des écritures et sur une vérification de session déclenchée par le clavier ou le pointeur, au plus une fois par minute pour ces interactions. Pour un essai prolongé dans Postman, ajouter cet en-tête uniquement lors des actions manuelles. Cette indication ne donne aucun droit et ne remplace pas le jeton CSRF.

Les lectures automatiques n’envoient pas ce signal. Le navigateur lit `X-Campus-Reste-Ms` sur GET /auth/csrf pour revérifier la session à l’échéance. Une activité dans un autre onglet peut avoir prolongé la session. À la première requête après expiration, le serveur invalide la session avant la restauration du contexte de sécurité. Une lecture privée nécessite alors une nouvelle connexion.

Uniquement sur une répétition configurée en profil demo avec `CAMPUS_REPETITION`, GET /repetition permet à un membre de vérifier l’UUID de l’instance via le proxy. Le contrôleur vérifie le catalogue et exclut les ports MySQL 3306 et 3307. Un UUID différent ou une réponse autre que 200 interrompt le scénario. Voir [la recette](recette.md).

## Erreurs communes

Réponses JSON, sauf contenu binaire et 204. Exemple réel de structure de validation, avec `champs` vide lorsque l’erreur ne vise aucun champ particulier.

```json
{"code":"INVALIDE","message":"Vérifiez les champs indiqués.","champs":{"dateEvenement":"La date ne peut pas être future."}}
```

| HTTP | Signification |
|---|---|
| 400 | `INVALIDE`, `FORMAT` ou `FICHIER`. Vérifiez les champs, le format et la taille. |
| 401 | `IDENTIFIANTS` ou `SESSION`. Les lectures privées exigent une connexion. |
| 403 | `CSRF` ou `INTERDIT`. Jeton absent ou périmé, ou membre non autorisé. La vérification CSRF d’une écriture peut précéder l’authentification. |
| 404 | `ABSENT`. Identifiant ou fichier introuvable. |
| 409 | `CONFLIT`. Décision déjà prise, doublon, état incompatible ou concurrence. Rechargez la ressource. |
| 500 | `INTERNE`. Incident côté serveur. Vérifier ses journaux sans communiquer les secrets. |

Tous les appels marqués « membre » peuvent donner 401. Chaque écriture peut donner 403 en l’absence d’un jeton valide. Ces cas s’ajoutent aux erreurs indiquées par ligne. Les exemples abrégés de lecture montrent les champs importants. Les formes détaillées suivent les tableaux.

## Connexion et référentiels

| Requête et exemple de saisie | Accès | Exemple de retour | Erreurs propres | Utilisé par |
|---|---|---|---|---|
| `GET /auth/csrf` | Public | 200 · `{"headerName":"X-CSRF-TOKEN","token":"<valeur dynamique>","connecte":false}` | 500 | http.js, AuthContext |
| `POST /auth/login` · `username=a@example.test`, `password` local | Public avec jeton | 204, session ouverte | 401, 403 | Connexion, AuthContext |
| `GET /auth/me` | Membre | 200 · `{"id":1,"nom":"Amal B.","email":"a@example.test"}` | 401 | AuthContext |
| `POST /auth/logout` sans corps | Session et jeton | 204, invalidation et suppression du cookie | 403 | Navigation, AuthContext |
| `GET /categories` | Public | 200 · premier élément `{"id":1,"nom":"Accessoires"}` | 500 | Choix, FormulaireAnnonce, FiltresAnnonces |
| `GET /lieux` | Membre | 200 · élément `{"id":1,"nom":"Bibliothèque"}` | 401 | Choix, Restitutions, FiltresAnnonces |
| `GET /campus` | Public | 200 · liste de `id, titre, consignes, service, contactOfficiel, source, dateVerification`. Exemple `{"id":3,"titre":"Lors de la remise","service":null}` | 500 | Consignes, InfosCampus, DetailAnnonce |

Les contacts et services ne sont exposés qu’avec une source et une date de vérification admissibles. Les données initiales ne fournissent aucune coordonnée institutionnelle.

## Annonces

| Requête et exemple de saisie | Accès | Exemple de retour | Erreurs propres | Utilisé par |
|---|---|---|---|---|
| `POST /annonces` · multipart ci-dessous | Membre | 201 · `{"id":6}` | 400 | ObjetTrouve et ObjetPerdu via FormulaireAnnonce |
| `GET /annonces?q=gourde&type=TROUVE&categorieId=1&lieuId=1&date=2026-01-11&statut=DISPONIBLE` | Membre | 200 · liste de fiches, éventuellement `[]` | 400 | Annonces, CarteAnnonce, Accueil |
| `GET /annonces/6` | Membre | 200 · fiche ci-dessous | 400, 404 | DetailAnnonce, Reclamation |
| `GET /annonces/6/photo` | Membre | 200 · octets `image/jpeg` ou `image/png` | 400, 404 | Photo dans CarteAnnonce et DetailAnnonce |
| `GET /me/annonces` | Membre, ses propres annonces | 200 · fiches avec `estAuteur=true`, historique compris | 401 | MonEspace |

Exemple de création avec `photo` facultative. Le serveur déduit l’auteur et le statut. Les limites du nom et de la description sont respectivement de 100 et 1 500 caractères. Utilisez une date passée ou courante. Pour une perte, envoyez `PERDU` avec le dernier lieu connu.

```text
type          TROUVE
nom           Gourde bleue
description   Sur une table près de la fenêtre.
categorieId   1
lieuId        1
dateEvenement 2026-01-11
photo         demo/gourde-bleue.jpg
```

Exemple de fiche pour B avant réclamation. Le champ `photo` peut être nul. L’e-mail de l’auteur, les preuves et les rendez-vous ne sont jamais inclus.

```json
{
  "id":6,"nom":"Gourde bleue","description":"Sur une table près de la fenêtre.",
  "type":"TROUVE","statut":"DISPONIBLE","categorie":"Accessoires","lieu":"Bibliothèque",
  "dateEvenement":"2026-01-11","createdAt":"2026-01-12T10:00:00+01:00",
  "photo":"/api/annonces/6/photo","estAuteur":false,"peutReclamer":true
}
```

Les six critères sont facultatifs. `q` cherche dans le nom, la description, la catégorie ou le lieu. Chaque autre filtre est combiné par ET. La date vise l’événement. Les résultats sont triés par date de publication puis identifiant décroissants. Les valeurs de statut autorisées sont `DISPONIBLE`, `RESERVE`, `RESTITUE` et `EN_RECHERCHE`.

## Réclamations et remises

| Requête et saisie | Accès | Exemple de retour | Erreurs propres | Utilisé par |
|---|---|---|---|---|
| `POST /annonces/6/reclamations` · multipart `message=Je reconnais ma gourde`, `justification=Mes initiales sont gravées sous le bouchon`, `preuve=demo/preuve-B.pdf` facultative | Membre distinct de l’auteur, objet trouvé disponible | 201 · `{"id":2}` | 400, 403, 404, 409 | Reclamation |
| `GET /me/reclamations` | Demandeur | 200 · liste privée des demandes envoyées | 401 | MesDemandes |
| `GET /reclamations/recues` | Auteur des annonces | 200 · liste privée, regroupée par `annonceId` dans React | 401 | DemandesRecues |
| `GET /reclamations/2/preuve` | Auteur ou demandeur de la demande 2 | 200 · fichier JPEG, PNG ou PDF téléchargé | 403, 404 | Demande |
| `PATCH /reclamations/2/decision` · `{"decision":"ACCEPTER"}` ou `{"decision":"REFUSER"}` | Auteur | 200 · `{"statut":"ACCEPTEE","restitutionId":2}` ou `{"statut":"REFUSEE","restitutionId":null}` | 400, 403, 404, 409 | DemandesRecues |
| `GET /restitutions` | Membre, uniquement ses remises | 200 · tableau de remises | 401 | Restitutions |
| `PATCH /restitutions/2/planifier` · `{"lieuId":2,"datePrevue":"2030-07-04T15:30:00+01:00"}` | Auteur, remise à planifier, date future | 204 sans corps | 400, 403, 404, 409 | Restitutions |
| `PATCH /restitutions/2/confirmer` sans corps | Auteur, remise planifiée | 204 sans corps | 403, 404, 409 si déjà terminée | ConfirmationRemise |
| `GET /statistiques` | Membre | 200 · tableau de bord ci-dessous | 401 | Statistiques |

Le message est obligatoire et limité à 800 caractères. La justification est également obligatoire et limitée à 1 000 caractères. La preuve, facultative, n’est jamais un chemin système. Exemple d’une demande envoyée ou reçue, avant décision.

```json
[{
  "id":2,"annonceId":6,"objet":"Gourde bleue","demandeur":"Bilal R.",
  "message":"Je reconnais ma gourde","justification":"Mes initiales sont gravées sous le bouchon",
  "preuve":"/api/reclamations/2/preuve","statut":"EN_ATTENTE",
  "createdAt":"2026-01-12T10:20:00+01:00","dateDecision":null
}]
```

Exemple pour B après planification. La date effective est fixée par le serveur au moment de la confirmation. C ne voit pas cet élément.

```json
[{
  "id":2,"annonceId":6,"objet":"Gourde bleue","auteur":"Amal B.","demandeur":"Bilal R.",
  "estAuteur":false,"statut":"PLANIFIEE","lieu":"Hall A",
  "datePrevue":"2030-07-04T15:30:00+01:00","dateEffective":null
}]
```

Exemple après le scénario complet. Le taux est arrondi à un dixième et vaut `null` sans trouvaille. Les groupes vides ne produisent pas de ligne.

```json
{
  "total":6,"perdus":2,"trouves":4,"restitues":2,"enAttente":0,"taux":50.0,
  "categories":[{"nom":"Électronique","effectif":3},{"nom":"Accessoires","effectif":2},{"nom":"Documents","effectif":1}],
  "lieux":[{"nom":"Bibliothèque","effectif":2},{"nom":"Cafétéria","effectif":2},{"nom":"Hall A","effectif":2}]
}
```
