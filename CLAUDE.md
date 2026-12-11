# Umatier

Commandes : voir [DEVELOPMENT.md](DEVELOPMENT.md) ; le déploiement (`run deploy`) touche hadès, la production. La synchro du catalogue passe par la skill `sync-umas`.

## Conventions

- Interface en anglais ; documentation et échanges en français.
- Pas de commentaires dans le code.
- Toutes les marges, espacements et tailles de mise en page utilisent les jetons `--s1`… de `src/styles.css`, multiples de la base `--space` (4 px). Jamais de valeur en dur.
- Les tailles de texte passent par les jetons `--text-*` : `h1` pour les titres de page (via `PageTitle`), `h2` pour les sections, `h3` pour les titres de carte.
- Un élément réutilisable devient un composant de `src/components/` ; les vues ne font qu'assembler.
- L'API répond en anglais avec un `code` stable ; `src/api.js` le traduit pour l'interface.
- Un appel par bloc affiché, jamais un appel par petit élément : page de garde `/api/lists?q=<recherche>&offset=<n>` (par popularité, ou par proximité avec la recherche ; 50 listes par page en défilement infini) ; page de liste `/api/lists/<liste>?user=<trainer>` (communauté, mon classement et celui du trainer affiché) ; profil `/api/profiles/<trainer>` puis ses listes `/api/profiles/<trainer>/rankings` ; trainers `/api/lists/<liste>/trainers`. La vue communautaire et les classements personnels sont la même page (`ListView`) : passer de l'une à l'autre ne recharge rien.
- Toute requête passe par `src/api.js`, qui alimente la barre de chargement du haut (`LoadingBar`) ; un bloc en attente de ses données affiche `AppSpinner`.
- Un classement s'enregistre à chaque mouvement d'uma (`PATCH /api/lists/<liste>/ranking` avec `{ ids, rank, before }`, `rank` nul pour retirer) : pas de bouton d'enregistrement. `src/outbox.js` met les mouvements en file, les garde tant que le serveur ne les a pas acceptés (hors ligne ou en erreur) et prévient au retour du réseau.
- Le profil n'est chargé (`/api/me`) qu'au démarrage de l'app, sans bloquer l'affichage. La session est gardée en cache (`umatier:session`) : on ne la redemande à Better Auth qu'au retour d'une connexion Google, à l'expiration du jeton ou sur une réponse 401.

## Données

- `src/data/umas.json`, `public/umas/*.webp` et `public/umas/faces/*.webp` sont générés par `scripts/sync-umas.js` : ne pas les modifier à la main.
- Les images d'umas et les fichiers de `/assets/` sont servis en cache navigateur immuable (`vercel.json`) : une image ne s'affiche que par `imageOf` ou `faceOf`, dont l'adresse porte l'empreinte de son contenu (`?v=`), calculée au build par `dev/uma-versions-plugin.js`. Une image changée sous le même nom change donc d'adresse ; en dev, redémarrer Vite après une synchro.
- Une uma s'affiche en entier, dans un carré à fond transparent (`imageOf`) ; seuls les avatars des trainers utilisent le visage recadré (`faceOf`, prop `face` de `UmaPortrait`), généré pour les tenues Uniform, Racing, Alt et les autres personnages. On choisit son avatar parmi les Racing, les Alt et les autres personnages ; les visages Uniform restent générés pour les profils qui en ont un.
- Chaque tenue porte son recadrage (`crop`), calculé par la synchro ; les échantillons des groupes (`samples`) et des autres personnages (`others`) en dépendent et sont choisis à la synchro, pas dans l'app. La même règle de placement gauche/centre/droite (`shared/spread.js`) dispose dans l'app les aperçus des cartes de liste.
- Identifiants de tenue : `<perso>-uniform`, `<perso>-racing`, `<perso>-casual`, `<perso>-other` pour les personnages secondaires, et l'identifiant de carte GameTora pour les tenues Alt. Un perso absent de GameTora prend son slug du site officiel comme identifiant.
- Le filtre Global/JP est appliqué côté client (`isVisible`) : les classements stockent toutes les tenues, y compris celles masquées.

## Pièges

- Une liste n'appartient à personne : sa création insère aussi un classement vide pour son créateur, et un trigger supprime la liste quand son dernier classement disparaît.
- L'unicité des noms de liste repose sur `title_key` (minuscules, sans accents ni ponctuation), calculé par `shared/text.js`. Les adresses utilisent ce même calcul (`slugOf`) : `/l/<liste>` et `/l/<liste>/u/<trainer>`, où le trainer est son nom en minuscules. L'API accepte aussi l'identifiant à la place du nom, pour les anciens liens.
- La connexion est servie par Better Auth sous `/api/auth/…` (`api/auth/[...path].js`), sans son SDK client : `src/auth.js` appelle directement `/sign-in/social`, `/get-session` et `/sign-out`. La session vit dans un cookie ; l'API, elle, n'accepte que le jeton JWT que `get-session` renvoie dans l'en-tête `set-auth-jwt` (plugin `jwt`), envoyé en `Authorization: Bearer`. Le retour de Google porte le paramètre `signed_in`, qui déclenche la récupération de la session.
- Les tables de Better Auth (`user`, `session`, `account`, `verification`, `jwks`) sont dans `schema.sql` ; les identifiants des utilisateurs sont des UUID, repris de Neon Auth, et `profiles.user_id` les contient.
- Le client ne peut rien importer depuis `api/` : en dev, toute requête `/api/…` part vers les fonctions serverless. Le code commun vit dans `shared/`.
- En production, `server/index.js` sert `api/` et passe `/l/…` et `/u/…` à `api/share.js`, qui lit `dist/index.html` : il faut donc un build avant de le lancer. Vite (`npm run dev`) ne sert que `api/`, via le même routage (`server/router.js`) ; en local, l'app sert `/l/…` et `/u/…` sans métadonnées de partage.
- Une adresse inconnue renvoie l'app avec un code 404. En production, Nginx ne sert `index.html` en 200 que pour `/` et `/setup`, et `server/index.js` décide pour `/l/…` et `/u/…` (404 si la liste ou le trainer n'existe pas) : une nouvelle route de l'app doit être ajoutée à l'un ou à l'autre.
- L'app n'a plus de service worker. `public/sw.js` reste publié pour désinstaller l'ancien et vider ses caches sur les appareils déjà passés sur l'app : ne pas le supprimer.

## Tester l'API sans compte Google

Lancer `npm start` sur un Postgres local jetable, avec un `BETTER_AUTH_SECRET` quelconque et des identifiants Google factices. Pour obtenir une session, un script à part crée un compte avec la même base et le même secret, mais avec `emailAndPassword` activé (`auth.api.signUpEmail(…, asResponse: true)`) ; son cookie, passé à `/api/auth/get-session`, renvoie le jeton de l'API dans `set-auth-jwt`.
