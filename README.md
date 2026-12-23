# TanyKely — README des modifications pour un agent IA

Ce document sert de consigne à GitHub Copilot, OpenCode, Codex ou tout autre agent chargé d'adapter le dépôt existant à la nouvelle identité et au cahier des charges de **TanyKely**.

## 1. Identité et objectif

- **Nom du jeu :** TanyKely.
- **Concept :** jeu de plateau de propriété et de stratégie inspiré de Madagascar.
- **Plateforme actuelle :** application Web PWA.
- **Technologies :** React + Vite + TypeScript.
- **Appareils ciblés :** téléphone, tablette et ordinateur.
- **MVP :** partie locale de 2 à 4 joueurs sur un même appareil.
- **Langue principale :** français.

Ne plus utiliser « Monopoly Madagascar » comme nom du produit. Ne pas reprendre le nom, le logo, les illustrations, les textes ou les cartes de Monopoly. Créer une identité propre à TanyKely.

**Important : ne pas migrer vers React Native ou Expo.** Une application native pourra être envisagée ultérieurement, mais elle ne fait pas partie du périmètre actuel.

## 2. Stack technique à utiliser

- Vite
- React
- TypeScript strict (`strict: true`, aucun `any`)
- Zustand pour l'état global
- Zod pour valider les sauvegardes
- SVG et CSS pour le plateau et les animations
- `vite-plugin-pwa` pour l'installation et le fonctionnement hors ligne
- Vitest et Testing Library pour les tests
- ESLint
- npm

Choisir des versions stables et compatibles. Ne pas ajouter de dépendance sans justification.

## 3. Fonctionnalités du MVP

Le jeu doit permettre de :

1. Créer une partie de 2 à 4 joueurs.
2. Définir les noms et les pions des joueurs.
3. Afficher le plateau et les positions des joueurs.
4. Lancer deux dés et gérer les tours.
5. Acheter une propriété disponible.
6. Payer et percevoir les loyers.
7. Construire sur un groupe complet, selon les règles validées.
8. Gérer les taxes, événements, dettes et faillites.
9. Déterminer la fin de partie et afficher les résultats.
10. Sauvegarder localement et reprendre une partie après rechargement.

Hors périmètre MVP : comptes, serveur, multijoueur en ligne, chat, classements, hypothèques et échanges entre joueurs.

## 4. Règles déjà définies

- Plateau de 32 cases.
- 4 cases d'angle.
- 20 propriétés.
- 6 cases événement.
- 2 cases taxe.
- 6 groupes inspirés des anciennes provinces, de tailles 4, 4, 3, 3, 3 et 3.
- Capital initial : 1 500 000 Ar par joueur.
- Passage par Départ : +200 000 Ar.
- Deux dés par tour.
- Un double donne un tour supplémentaire.
- Achat au prix affiché, sans enchères.
- Loyer doublé si le propriétaire possède tout le groupe.
- Construction limitée à 3 niveaux et possible uniquement avec un groupe complet.
- En cas de dette, possibilité de vendre les constructions à la banque à 50 % de leur valeur ; sinon, faillite et retour des actifs à la banque.
- Fin de partie lorsqu'il ne reste qu'un joueur solvable ou après 20 tours complets. Dans ce dernier cas, le joueur ayant la plus grande valeur nette gagne.

### Règles à clarifier avant de coder

Ne pas inventer ces règles. Les présenter à l'utilisateur sous forme de propositions et attendre son accord :

- Fonction des deux cases d'angle autres que Départ et Repos.
- Ordre et noms des 32 cases.
- Noms des propriétés, prix, loyers et coûts de construction.
- Montants des taxes.
- Contenu et effets des cartes événement.
- Conséquence des doubles successifs.
- Ordre des opérations lorsqu'un joueur ne peut pas payer.
- Calcul exact de la valeur nette.
- Définition d'un tour complet et traitement des égalités.

## 5. Architecture cible

```text
src/
├── engine/       # Règles du jeu en TypeScript pur
├── data/         # Cases, propriétés et cartes
├── store/        # État global Zustand
├── components/   # Plateau, pions, dés et panneaux
├── screens/      # Accueil, joueurs, partie et résultats
└── storage/      # Sauvegarde locale
docs/
├── GAME_RULES.md
├── ARCHITECTURE.md
└── ROADMAP.md
```

Adapter cette structure si le dépôt possède déjà une architecture cohérente. Ne pas déplacer ou supprimer des fichiers sans raison.

### Moteur de jeu

- `src/engine/` ne doit importer ni React, ni le DOM, ni Zustand, ni les API de stockage du navigateur.
- Les règles doivent être testables indépendamment de l'interface.
- Prévoir une fonction centrale de type `applyAction(state, action)` qui retourne un nouvel état accompagné d'événements, ou une erreur typée.
- L'interface ne doit jamais modifier directement les soldes, positions ou propriétés.
- Toute action doit être validée par le moteur : joueur actif, fonds suffisants, propriété disponible, etc.
- Représenter l'argent par des nombres entiers en ariary.
- Utiliser un générateur pseudo-aléatoire initialisé par une graine et conserver son état dans la partie pour permettre une reprise cohérente.

### Sauvegarde

- Sauvegarder les parties localement.
- Valider les données récupérées avec Zod avant utilisation.
- Gérer les sauvegardes absentes, anciennes ou corrompues.
- Ne jamais supposer qu'une sauvegarde locale est valide.

## 6. Interface et expérience utilisateur

Concevoir d'abord pour un écran mobile de 360 px de largeur, en portrait.

- Le plateau doit rester visible sans défilement horizontal.
- Les détails d'une case peuvent être affichés dans un panneau dédié.
- Les zones tactiles doivent mesurer au moins 44 × 44 px.
- Aucune action essentielle ne doit dépendre du survol.
- Toujours afficher clairement le joueur actif, les soldes, les dés, l'action disponible et le dernier événement.
- Employer une identité chaleureuse inspirée de Madagascar, respectueuse et lisible.
- Distinguer les pions par leur forme ou leur symbole, pas uniquement par leur couleur.
- Prévoir la navigation au clavier et respecter `prefers-reduced-motion`.
- Préserver les performances sur les téléphones modestes.

## 7. PWA et déploiement

- Configurer `vite-plugin-pwa`.
- Rendre l'application installable sur les appareils compatibles.
- Mettre en cache les ressources nécessaires pour jouer hors ligne après le premier chargement.
- Vérifier le comportement de mise à jour du service worker.
- Préparer le déploiement sur GitHub Pages.
- Configurer correctement `base` dans Vite selon le nom du dépôt.
- Ajouter ou vérifier le workflow GitHub Actions.
- Ne jamais affirmer que le déploiement fonctionne sans avoir vérifié le build et le workflow.

## 8. Méthode de travail obligatoire

Travailler par étapes. Attendre la validation de l'utilisateur aux points de contrôle.

### Étape 1 — Audit du dépôt

1. Examiner les fichiers, dossiers, scripts et dépendances existants.
2. Identifier les fonctionnalités déjà présentes.
3. Repérer les écarts avec la cible Web PWA et l'identité TanyKely.
4. Présenter un diagnostic et un plan de modification priorisé.
5. **Ne modifier aucun fichier avant validation du plan.**

### Étape 2 — Mise à niveau technique

Après validation, adapter si nécessaire Vite, React, TypeScript, ESLint, Vitest, la PWA et GitHub Pages. Préserver le code existant qui reste utile.

### Étape 3 — Documentation des règles

Créer `docs/GAME_RULES.md` avec les règles validées et une section séparée pour les décisions ouvertes. Proposer des options pour les règles manquantes et attendre l'approbation avant de développer le moteur.

### Étape 4 — Moteur de jeu

Implémenter progressivement les types, données, actions et transitions d'état. Ajouter des tests unitaires pour les règles et les cas limites avant de connecter l'interface.

### Étape 5 — Interface

Développer les écrans, le plateau, les pions, les dés et les panneaux d'action. Toutes les actions de jeu doivent passer par le moteur.

### Étape 6 — Sauvegarde et finition

Ajouter la sauvegarde locale, la validation Zod, le mode PWA hors ligne, l'accessibilité et les vérifications finales.

## 9. Qualité et tests

Tester au minimum :

- Fonds insuffisants.
- Propriété déjà possédée.
- Passage du plateau et franchissement de Départ.
- Action effectuée hors du tour du joueur.
- Action répétée ou invalide.
- Faillite et restitution des actifs.
- Sauvegarde corrompue ou incompatible.
- Reprise après rechargement.
- Parties à 2, 3 et 4 joueurs.

Après chaque étape, exécuter les commandes disponibles :

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Si un script n'existe pas, le signaler et proposer de l'ajouter. Ne jamais déclarer une commande réussie si elle n'a pas réellement été exécutée. Corriger les erreurs avant de continuer.

## 10. Règles de modification du dépôt

- Ne pas réécrire tout le projet sans nécessité.
- Ne pas supprimer ou remplacer un fichier sans expliquer pourquoi et obtenir l'accord de l'utilisateur.
- Ne pas écraser les changements locaux de l'utilisateur.
- Ne pas ajouter de secrets, clés API ou mots de passe.
- Garder le code lisible, typé et modulaire.
- Éviter les abstractions prématurées.
- Documenter les décisions d'architecture importantes.
- Signaler les hypothèses et les points bloquants.

## 11. Compte rendu à chaque étape

Fournir systématiquement :

1. **Modifications réalisées** : fichiers créés ou modifiés et raison.
2. **Vérifications exécutées** : commandes réellement lancées et résultats.
3. **Points en attente** : décisions ou problèmes non résolus.
4. **Prochaine étape proposée** : travail prévu après validation.

Ne pas commencer une étape suivante lorsqu'une validation utilisateur est requise.

---

## Prompt prêt à utiliser avec l'agent

Tu es un développeur senior spécialisé en React, TypeScript et applications Web PWA. Lis intégralement ce README ainsi que le cahier des charges existant du projet TanyKely.

Ta mission est d'adapter le dépôt existant à cette spécification, en conservant les fonctionnalités utiles et les changements déjà réalisés.

Commence uniquement par l'audit du dépôt. Présente la structure actuelle, les écarts avec cette spécification, les fichiers concernés et un plan de travail priorisé.

**Ne modifie aucun fichier avant que je valide ton plan.**

La cible actuelle est une application **React + Vite + TypeScript Web PWA**, et non React Native ou Expo. Une version mobile native pourra être envisagée plus tard, mais elle est hors périmètre pour le moment.

Respecte les règles de validation, de tests, de sécurité et de compte rendu définies dans ce document. Ne devine pas les règles du jeu encore ouvertes : demande une validation avant de les implémenter.
