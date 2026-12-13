# Développement

## Stack

- **Vue 3** + **Vite** pour l'app, **vue-router**, avec rendu côté serveur (SSR) puis hydratation.
- **API** en Node 24 (`api/`, une route par fichier), servie avec les pages en production par `server/index.js` et en local par des plugins Vite (`dev/api-plugin.js`, `dev/ssr-plugin.js`).
- **Postgres**, schéma appliqué automatiquement au premier appel.
- **Better Auth** pour la connexion Google, servi par l'API sous `/api/auth` ; l'API vérifie les jetons JWT qu'il émet.
- **sharp** pour les images (synchro des umas, icônes, images de partage des listes), avec **opentype.js** pour y tracer le texte.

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
4. Récupérer le catalogue des umas de la production dans `data/` (ou le générer avec `run sync`) :

   ```sh
   run catalog
   ```

5. Appliquer le schéma (facultatif, l'API le fait au premier appel) :

   ```sh
   npm run db:init
   ```

## Commandes

Les tâches courantes passent par [Run](https://github.com/pyrsmk/run) (`Runfile.rb`) ; `run` seul les liste.

| Commande | Rôle |
| --- | --- |
| `run dev` | app + API sur http://localhost:5173 |
| `run build` | build de production dans `dist/` (app) et `dist/server/` (rendu serveur) |
| `run test` | tests unitaires (`node --test`) |
| `run sync` | synchro locale des personnages, tenues et visuels dans `data/` (`run sync force` pour retélécharger les images) |
| `run catalog` | récupère dans `data/` le catalogue des umas de la production |
| `run sync_logs` | bilan des dernières synchros des umas sur hadès |
| `run icons` | régénère les icônes et l'image de partage dans `public/` |
| `run deploy` | déploie sur hadès |
| `run status` | état de l'API, de Postgres et de Nginx sur hadès |
| `run logs` | suit les logs de l'API sur hadès |
| `npm start` | serveur de production de l'API et des pages (`server/index.js`, port `PORT`, 3000 par défaut), après un build |
| `npm run db:init` | applique le schéma sur `DATABASE_URL` |

## Production

Umatier tourne sur le droplet DigitalOcean **hadès**, sous l'utilisateur `www-data` :

- **Nginx** (`/etc/nginx/sites-available/umatier.animi.st`) sert les fichiers statiques de `dist/` et les images d'umas de `data/umas/`, avec un cache immuable pour `/assets/` et `/umas/`, et transmet tout le reste (pages, `/api/`, `/catalog.json`, `/sitemap.xml`) au serveur ;
- l'**API** (`server/index.js`) est le service systemd `umatier`, sur le port 3001 (le 3000 est pris par battler), configuré par `/etc/umatier.env` (mêmes variables que `.env`) ;
- **Postgres 18** héberge la base `umatier`, à laquelle `www-data` se connecte sans mot de passe par le socket local ;
- la **synchro des umas** (`scripts/sync-umas.js`) tourne chaque nuit vers 4 h (UTC) par le timer systemd `umatier-sync`, et écrit dans `data/` ; Cerbère alerte si elle échoue (`umatier-sync` dans ses `SERVICES`) ;
- le code est dans `/var/lib/www-data/umatier`, le catalogue des umas dans son dossier `data/`.

Les unités de la synchro sont dans `deploy/` ; à leur création ou modification, les installer en root sur hadès :

```sh
scp deploy/umatier-sync.* root@hades:/etc/systemd/system/
ssh root@hades 'systemctl daemon-reload && systemctl enable --now umatier-sync.timer'
```

`run deploy` construit l'app, envoie l'API et `dist/` par rsync, installe les dépendances, applique le schéma et redémarre le serveur, qui rend chaque page avec son contenu et ses métadonnées (titre, description, adresse canonique, image de partage).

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
