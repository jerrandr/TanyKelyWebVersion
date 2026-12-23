# TanyKely

TanyKely est un jeu de plateau web inspiré de Madagascar. Il se joue localement, à 2 à 4 personnes, sur un même appareil.

## Prérequis

- Node.js **20.19 ou plus récent**, ou **22.12 ou plus récent**
- npm

## Installation et lancement

```bash
git clone https://github.com/jerrandr/TanyKelyWebVersion.git
cd TanyKelyWebVersion
npm ci
npm run dev
```

Ouvrez ensuite l’adresse affichée dans le terminal (généralement `http://localhost:5173`).

La partie est enregistrée automatiquement dans le navigateur. Après le premier chargement, l’application peut être installée et utilisée hors ligne sur les navigateurs compatibles.

## Commandes utiles

```bash
npm run build      # Vérifier les types et créer la version de production
npm run test       # Lancer les tests
npm run lint       # Vérifier le code
npm run typecheck  # Vérifier les types TypeScript
```

Pour construire avec le chemin du dépôt sur GitHub Pages :

```bash
VITE_BASE_PATH=/TanyKelyWebVersion/ npm run build
```

Le projet utilise React, TypeScript et Vite.
