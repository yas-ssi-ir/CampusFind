# Les deux sprints et le travail à cinq

Les 12 tickets sont implémentés dans la même application. Les branches, responsables et messages ci-dessous sont des **propositions pour les revues et les évolutions**. Ils ne simulent pas un historique de contributions. Aucune opération distante n’a été effectuée. Les dix jours par sprint du plan restent une estimation pédagogique.

Les fichiers React sont sous `frontend/src`. Le code Java est dans `backend/src/main/java/ma/ensao/campusfind` et les tests dans le même package sous `src/test/java`. Toutes les routes HTTP sont préfixées par `/api`. Les formulaires utilisent les DTO de `Contrat.java`. Les tests React sont centralisés dans `test/campus.test.jsx`. La vérification navigateur est dans `tests-e2e/parcours.py`.

## Sprint 1 · Connexion et consultation

| Story et ticket | Responsable → relecture | Écran et code principal | API et serveur | Test et état |
|---|---|---|---|---|
| US01 · SCRUM-10 | M1 → M3 | `/connexion`, Connexion.jsx, AuthContext.jsx, Prive.jsx, http.js | GET auth/csrf et auth/me, POST auth/login et auth/logout. SecurityConfig, SessionController | SessionTest et Chromium · réussi |
| US02 · SCRUM-11 | M2 → M4 | `/declarer/trouve`, ObjetTrouve.jsx, FormulaireAnnonce.jsx, DepotFichier.jsx | GET categories et lieux, POST annonces. V2, AnnonceController, AnnonceService, FichierService | AnnonceCreationTest, React, Chromium · réussi |
| US03 · SCRUM-12 | M3 → M5 | `/declarer/perdu`, ObjetPerdu.jsx, FormulaireAnnonce.jsx | GET categories et lieux, POST annonces. AnnonceService, AnnonceRepository | AnnonceCreationTest, React, Chromium · réussi |
| US04 · SCRUM-13 | M4 → M1 | `/annonces` et `/mon-espace`, Annonces.jsx, CarteAnnonce.jsx, MonEspace.jsx | GET annonces, annonces/{id}/photo et me/annonces. AnnonceController, AnnonceService | AnnonceLectureTest, React, Chromium · réussi |
| US05 · SCRUM-14 | M5 → M2 | `/annonces/:id` et `/campus`, DetailAnnonce.jsx, InfosCampus.jsx, Consignes.jsx | GET annonces/{id}, annonces/{id}/photo et campus. ReferentielController, AnnonceService | AnnonceLectureTest, React, Chromium · réussi |

L’accueil et la navigation sont communs aux deux sprints. M5 coordonne `App.jsx` et `Navigation.jsx`. M1 valide les redirections. M2 et M3 travaillent ensemble sur le formulaire partagé. Les listes et l’espace personnel dépendent de la session et du modèle d’annonce.

## Sprint 2 · De la recherche à la restitution

| Story et ticket | Responsable → relecture | Écran et code principal | API et serveur | Test et état |
|---|---|---|---|---|
| US07 · SCRUM-16 | M4 → M1 | `/annonces`, BarreRecherche.jsx | GET annonces?q=…. AnnonceService et AnnonceRepository | AnnonceFilterTest, React, Chromium · réussi |
| US08 · SCRUM-17 | M4 → M1 | `/annonces`, FiltresAnnonces.jsx, Choix.jsx | GET annonces avec critères, categories et lieux. AnnonceService | AnnonceFilterTest, React, Chromium · réussi |
| US09 · SCRUM-18 | M3 → M5 | `/annonces/:id/reclamer` et `/mon-espace?vue=demandes`, Reclamation.jsx, MesDemandes.jsx | POST annonces/{id}/reclamations, GET me/reclamations et reclamations/{id}/preuve. V3, ReclamationService, FichierService | ReclamationCreationTest, React, Chromium · réussi |
| US10 · SCRUM-19 | M1 → M3 | `/demandes-recues`, DemandesRecues.jsx, Demande.jsx | GET reclamations/recues et reclamations/{id}/preuve, PATCH reclamations/{id}/decision. ReclamationController, DecisionService, V3 et V4 | DecisionTest et Chromium · réussi |
| US06 · SCRUM-15 | M2 → M4 | `/restitutions`, Restitutions.jsx | GET restitutions et lieux, PATCH restitutions/{id}/planifier. RestitutionController, RestitutionService, V4 | RestitutionTest, React pour l’heure locale et Chromium · réussi |
| US11 · SCRUM-20 | M3 → M5 | `/restitutions` et `/mon-espace?vue=historique`, ConfirmationRemise.jsx, MonEspace.jsx | PATCH restitutions/{id}/confirmer, GET me/annonces. RestitutionService | RestitutionTest, React, Chromium · réussi |
| US12 · SCRUM-21 | M5 → M2 | `/statistiques`, Statistiques.jsx | GET statistiques. StatistiqueController, StatistiqueService | StatistiqueTest, React, Chromium · réussi |

M4 part de la liste du premier sprint et coordonne Axios. US09 dépend de la fiche et des droits. US10 dépend des réclamations et de la table de remise. US06 se place après la décision dans le parcours. US11 s’appuie sur la planification. M2 coordonne les versions Flyway et l’entité Annonce. M5 valide les agrégats avant et après chaque changement d’état.

## Branches et scénarios de revue

| Branche proposée | Message à utiliser pour une modification réelle | Contrôle demandé au relecteur |
|---|---|---|
| `feature/SCRUM-10-session` | SCRUM-10 Vérifier la restauration de session | Ouvrir une page privée, se connecter, recharger, se déconnecter. |
| `feature/SCRUM-11-trouvaille` | SCRUM-11 Fiabiliser les photos des trouvailles | Créer avec un JPEG et vérifier le rejet d’un faux fichier. |
| `feature/SCRUM-12-perte` | SCRUM-12 Valider le dernier lieu connu | Publier sans photo et refuser une date future. |
| `feature/SCRUM-13-liste` | SCRUM-13 Vérifier les cartes et l’espace personnel | Comparer les publications de deux comptes et la liste globale. |
| `feature/SCRUM-14-fiche` | SCRUM-14 Contrôler les informations publiques | Inspecter une fiche, les consignes et une fiche inexistante. |
| `feature/SCRUM-16-recherche` | SCRUM-16 Vérifier la recherche multicritère | Faire ressortir un mot présent seulement dans la description. |
| `feature/SCRUM-17-filtres` | SCRUM-17 Restaurer les filtres après navigation | Obtenir trois, deux puis une gourde. Tester le retour et la remise à zéro. |
| `feature/SCRUM-18-reclamation` | SCRUM-18 Protéger la preuve privée | Essayer le lien de B avec C et contrôler le 403. |
| `feature/SCRUM-19-decision` | SCRUM-19 Vérifier le verrou de décision | Exécuter DecisionTest et lire les deux réponses 200 et 409. |
| `feature/SCRUM-15-rendez-vous` | SCRUM-15 Vérifier l’heure de remise | Refuser une date passée et comparer l’heure chez A et B. |
| `feature/SCRUM-20-confirmation` | SCRUM-20 Préserver la date effective | Répéter la confirmation et vérifier l’historique. |
| `feature/SCRUM-21-statistiques` | SCRUM-21 Contrôler les indicateurs | Vérifier les répartitions, 25 %, 50 % et le cas sans trouvaille. |

## Publier le projet initial sur GitHub

Ces commandes sont destinées à l’équipe. Une seule personne effectue la publication initiale.

1. Sur GitHub, créez un dépôt personnel privé nommé `campus-find`, vide, sans README automatique, licence ou fichier gitignore. Copiez son URL HTTPS depuis le bouton **Code**.
2. Ouvrez un PowerShell à la racine du dossier extrait. Inspectez le contenu avant le commit. Les exemples fictifs sont destinés à être partagés. Aucun fichier utilisateur, mot de passe, répertoire de dépendances ou journal ne doit être indexé.

```powershell
Set-Location "$HOME\ProjetsCampus\campus-find"
git init -b main
git status --short
git add .gitignore .gitattributes .env.example README.md backend frontend scripts docs demo tests-e2e
git diff --cached --stat
git diff --cached --check
git commit -m "Intégrer CampusFind et les tests des deux sprints"
$depot = Read-Host "URL HTTPS du depot vide que vous avez cree"
git remote add origin $depot
git remote -v
git push -u origin main
```

Si le dossier provient déjà d’un clonage, vérifiez `git remote -v` et son historique avant toute action. N’initialisez pas un second dépôt et ne forcez pas un envoi sur un historique existant.

3. Dans le dépôt, ouvrez **Settings → Collaborators → Add people**. Invitez individuellement les quatre autres comptes GitHub. Demandez à chacun d’accepter son invitation. [Guide GitHub des invitations](https://docs.github.com/fr/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/inviting-collaborators-to-a-personal-repository).
4. Chaque autre membre exécute ces commandes dans un dossier où `campus-find` n’existe pas encore.

```powershell
$depot = Read-Host "URL HTTPS recue du responsable du depot"
git clone $depot campus-find
Set-Location .\campus-find
git status
```

Reprendre le [README](../README.md) pour installer les outils et bases **sur chaque poste**, sans extraire à nouveau l’archive. Git partage les sources. Les cinq personnes ont leurs propres bases et mots de passe. Pour la présentation, utilisez ensemble les trois sessions d’une seule instance.

## Contribution et intégration

À la racine d’un clone propre, exemple pour M3 et US09. Ne créez pas de commit vide pour les stories déjà présentes. Choisissez une modification ou un test utile et adaptez les fichiers au travail effectué.

```powershell
git switch main
git pull --ff-only origin main
git switch -c feature/SCRUM-18-reclamation
```

Après modification et tests, examinez les différences par fichier, indexez seulement les changements concernés et actualisez la branche.

```powershell
git diff
git add -p
git status
git diff --cached --check
git commit -m "SCRUM-18 Protéger la preuve privée"
git fetch origin
git merge origin/main
```

`git add -p` présente les modifications des fichiers suivis. Pour un nouveau fichier, utilisez `git add` suivi de son chemin précis. En cas de conflit, consultez `git status`, ouvrez les fichiers indiqués et résolvez ensemble les parties marquées par Git. Conservez les deux comportements nécessaires et retirez les marqueurs. Pour une migration déjà appliquée, gardez son contenu d’origine et créez une migration corrective avec un nouveau numéro. Ajoutez les fichiers résolus un par un puis exécutez `git merge --continue`. Avant une fusion, partez d’un arbre propre. `git merge --abort` peut alors annuler une fusion locale en cours.

Lancez les commandes de [recette](recette.md), puis publiez uniquement la branche de travail.

```powershell
git push -u origin feature/SCRUM-18-reclamation
```

Ouvrez une pull request vers `main` avec le ticket, les changements, les résultats et le scénario à reproduire. Ajoutez le relecteur prévu. Il compare les fichiers, teste la branche sur sa propre base et contrôle les autorisations côté serveur ainsi que le rendu mobile. Un autre membre valide la fusion selon l’accord du groupe. Après cette fusion, chacun exécute les commandes suivantes depuis la racine et rejoue les tests Java et React. Le responsable de la démonstration relance le scénario complet sur une instance réservée aux répétitions.

```powershell
git switch main
git pull --ff-only origin main
git status
```
