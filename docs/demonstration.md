# Soutenance en sept minutes

## Avant l’arrivée du professeur

- Une seule machine fait tourner MySQL, Spring et React. Démarrez le profil `demo`, puis Vite. Ouvrez [CampusFind](http://127.0.0.1:5173) dans trois profils distincts, par exemple un profil Chrome pour A, un autre pour B et Firefox pour C. Deux onglets du même profil partagent les cookies.
- Préparez `demo/gourde-bleue.jpg` et `demo/preuve-B.pdf` dans l’Explorateur. Utilisez uniquement le justificatif fictif.
- Comptez cinq annonces avant de commencer. Les écouteurs sont déjà restitués, les clés et la calculatrice disponibles, le chargeur et la carte étudiante en recherche. Il n’y a encore aucune gourde. Le tableau indique 1 restitution sur 3 trouvailles, soit 33,3 %.
- Une répétition complète change durablement les données. Pour répéter, utilisez une autre instance MySQL dédiée avec son propre port et définissez aussi un `CF_STORAGE` distinct avant le démarrage. Pour la soutenance, gardez la base vierge de toute répétition. Un redémarrage ne remet pas les compteurs à zéro.
- Gardez le mot de passe hors écran. Connectez B et C au préalable si le temps est limité. Préparez un autre onglet de statistiques dans le profil de A. Le bouton « Actualiser » relit directement MySQL via l’API.

## Déroulé et phrases de présentation

| Temps | Intervenant | Geste à l’écran et phrase proposée |
|---|---|---|
| 0:00–0:45 | M1, session A | « Quand on perd un objet, il faut savoir où chercher et comment prouver qu’il nous appartient. CampusFind regroupe ces deux étapes. » Sur l’accueil, cliquer sur **J’ai trouvé**, se connecter avec `a@example.test` et montrer le retour au formulaire. |
| 0:45–1:45 | M2, session A | Publier **Gourde bleue**, Accessoires, Bibliothèque, date du jour, description « Retrouvée sur une table près de la fenêtre. ». Ajouter le JPEG. « Nous gardons un détail secret pour vérifier les demandes. » Montrer les six annonces et le taux de 25 %. |
| 1:45–2:35 | M4, session B | Avec `b@example.test`, chercher `gourde`, choisir **Trouvé** et **Bibliothèque**, valider avec Entrée. Ouvrir la fiche, revenir à la liste puis rouvrir la fiche. « Les critères restent dans l’adresse. Aucune coordonnée personnelle n’apparaît. » |
| 2:35–3:25 | M3, sessions B et C | B clique sur **Réclamer cet objet**. Message « Je reconnais ma gourde. » Signe « Mes initiales sont gravées sous le bouchon ». Joindre `preuve-B.pdf`. C, connecté avec `c@example.test`, fait une demande distincte, par exemple « Il y a un autocollant sur le côté ». Montrer les deux demandes en attente dans les statistiques. |
| 3:25–4:20 | M1, session A | **Mon espace → Demandes reçues → Gourde bleue**. Comparer les justifications, télécharger la preuve de Bilal et accepter **Bilal R.**. « Une seule décision réserve la gourde et refuse l’autre demande. » Dans C, ouvrir **Mes demandes** et montrer « Refusée ». |
| 4:20–5:15 | M2, sessions A et B | A ouvre **Rendez-vous**, choisit Hall A et demain à 15 h 30, heure du Maroc. B consulte **Rendez-vous**. C ne voit pas cette remise. Le taux est toujours de 25 %. |
| 5:15–6:00 | M3, session A | Simuler l’échange physique. Cliquer sur **Confirmer la remise** puis **Oui, objet remis**. Montrer **Mon espace → Historique** et la date de remise dans **Rendez-vous**. |
| 6:00–7:00 | M5 | Afficher **Statistiques**, actualiser et expliquer le passage de 1/4 à 2/4. « Les six annonces restent disponibles et les deux demandes portent sur un seul objet. » Terminer en montrant **Infos campus** et les consignes sans contact inventé. |

## Chiffres à annoncer

| Moment | Total | Perdus | Trouvés | Restitués | Demandes en attente | Taux |
|---|---:|---:|---:|---:|---:|---:|
| Avant la gourde | 5 | 2 | 3 | 1 | 0 | 33,3 % |
| Après publication | 6 | 2 | 4 | 1 | 0 | 25 % |
| Après les deux demandes | 6 | 2 | 4 | 1 | 2 | 25 % |
| Après acceptation et planification | 6 | 2 | 4 | 1 | 0 | 25 % |
| Après remise confirmée | 6 | 2 | 4 | 2 | 0 | 50 % |

Répartition finale par catégorie – Électronique 3, Accessoires 2, Documents 1. Bibliothèque, Hall A et Cafétéria ont chacun 2 annonces. Le lieu du rendez-vous ne déplace aucune annonce entre lieux.

## Questions possibles

**Comment savoir que C n’a pas accès à la preuve ?** A et B peuvent utiliser « Télécharger la preuve » sur la demande de B. C ne voit pas cette demande. Montrer le résultat du test de répétition « preuve A et B OK, C 403 ». Le scénario vérifie aussi le refus directement par l’API avec la session de C. Utiliser uniquement le PDF fictif.

**Que se passe-t-il si deux demandes sont acceptées en même temps ?** Montrer `DecisionTest`. Deux requêtes distinctes sont lancées ensemble. Une seule réussit. La seconde reçoit 409. Une contrainte unique MySQL complète le verrou de l’annonce.

**Comment déclarer une perte ?** Après le bilan à 50 %, ou dans le profil `dev`, ouvrir **Déclarer → J’ai perdu**, publier une écharpe sans photo. L’état est « En recherche ». Une perte supplémentaire modifie les totaux et la répartition, donc évitez de la publier avant le bilan chiffré.

**Comment prouver que les données persistent ?** Redémarrer le backend et se reconnecter. Les données et photos restent sur disque. La session de connexion doit être rouverte après redémarrage du serveur.
