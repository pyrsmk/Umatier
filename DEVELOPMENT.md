# Développement

## Stack

- **Vue 3** + **Vite** pour l'app, **vue-router**.
- **Fonctions Vercel** (`api/`) en Node 24, servies en local par un plugin Vite (`dev/api-plugin.js`).
- **Postgres** chez **Neon**, schéma appliqué automatiquement au premier appel.
- **Better Auth** pour la connexion Google, servi par l'API sous `/api/auth` ; l'API vérifie les jetons JWT qu'il émet.
- **sharp** pour les images (synchro des umas, icônes).

## Installation

1. Node 24 (`.nvmrc`), puis :

   ```sh
   npm install
   cp .env.example .env
   ```

2. Dans Google Cloud, créer un client OAuth « Application Web » avec les URI de redirection `http://localhost:5173/api/auth/callback/google` et `https://umatier.animi.st/api/auth/callback/google`.
3. Renseigner `.env` :
   - `DATABASE_URL` : chaîne de connexion Postgres ;
   - `BETTER_AUTH_URL` : adresse de l'app (`http://localhost:5173` en local) ;
   - `BETTER_AUTH_SECRET` : secret aléatoire (`openssl rand -base64 32`) ;
   - `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` : identifiants du client OAuth.
4. Appliquer le schéma (facultatif, l'API le fait au premier appel) :

   ```sh
   npm run db:init
   ```

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | app + API sur http://localhost:5173 |
| `npm run build` | build de production dans `dist/` |
| `npm start` | serveur de production de l'API et des pages de partage (`server/index.js`, port `PORT`, 3000 par défaut), après un build |
| `npm test` | tests unitaires (`node --test`) |
| `npm run sync` | synchro des personnages, tenues et visuels (`-- --force` pour retélécharger les images) |
| `npm run icons` | régénère les icônes et l'image de partage dans `public/` |
| `npm run db:init` | applique le schéma sur `DATABASE_URL` |

## Déploiement Vercel

1. Importer le dépôt dans Vercel (framework Vite, détecté via `vercel.json`).
2. Ajouter l'intégration Neon ou renseigner `DATABASE_URL`, puis `NEON_AUTH_BASE_URL` et `VITE_NEON_AUTH_URL`.
3. Déployer. Les liens `/l/…` passent par `api/share.js`, qui ajoute les métadonnées de partage (titre, description, image) avant de servir l'app.

## API

| Route | Rôle |
| --- | --- |
| `GET /api/lists?q=&sort=popular\|new` | listes (recherche, tri) et liste du même nom si elle existe |
| `POST /api/lists` | crée une liste `{ title, groups, others }` |
| `GET /api/lists/:id` | liste, moyennes de la communauté et classement de l'utilisateur |
| `PUT\|DELETE /api/lists/:id/ranking` | enregistre ou retire son classement |
| `GET /api/lists/:id/trainers` | dresseurs ayant classé la liste |
| `GET /api/rankings/:list/:user` | classement d'un dresseur |
| `GET /api/profiles/:id` | profil public et ses classements |
| `GET\|PUT /api/me` | son propre profil |
| `GET /api/names/:name` | disponibilité d'un nom de dresseur |
