# Umatier

Commandes : voir [DEVELOPMENT.md](DEVELOPMENT.md) ; le déploiement (`run deploy`) touche hadès, la production.

## Conventions

- Interface en anglais ; documentation et échanges en français.
- Pas de commentaires dans le code.
- Toutes les marges, espacements et tailles de mise en page utilisent les jetons `--s1`… de `src/styles.css`, multiples de la base `--space` (4 px). Jamais de valeur en dur.
- Les tailles de texte passent par les jetons `--text-*` : `h1` pour les titres de page (via `PageTitle`), `h2` pour les sections, `h3` pour les titres de carte.
- Un élément réutilisable devient un composant de `src/components/` ; les vues ne font qu'assembler.
- L'API répond en anglais avec un `code` stable ; `src/api.js` le traduit pour l'interface.
- Un appel par bloc affiché, jamais un appel par petit élément : page de garde `/api/lists?q=<recherche>&offset=<n>` (par popularité, ou par proximité avec la recherche ; 50 listes par page en défilement infini) ; page de liste `/api/lists/<liste>?user=<trainer>` (communauté, mon classement et celui du trainer affiché) ; profil `/api/profiles/<trainer>` puis ses listes `/api/profiles/<trainer>/rankings` ; trainers `/api/lists/<liste>/trainers`. La vue communautaire et les classements personnels sont la même page (`ListView`) : passer de l'une à l'autre ne recharge rien.
- Toute requête passe par l'API de l'app (`useApi()`, `src/api.js`), qui alimente la barre de chargement du haut (`LoadingBar`) ; un bloc en attente de ses données affiche `AppSpinner`.
- Un classement s'enregistre à chaque mouvement d'uma (`PATCH /api/lists/<liste>/ranking` avec `{ ids, rank, before }`, `rank` nul pour retirer) : pas de bouton d'enregistrement. `src/outbox.js` met les mouvements en file, les garde tant que le serveur ne les a pas acceptés (hors ligne ou en erreur) et prévient au retour du réseau.
- Le serveur lit la session et le profil au rendu de la page et les transmet au client avec la page : le client ne redemande la session à Better Auth qu'à l'expiration du jeton ou sur une réponse 401.

## Rendu serveur

- Toutes les pages sont rendues côté serveur (SSR de Vue), puis hydratées : le même code tourne des deux côtés (`src/app.js`, `src/entry-server.js` pour le serveur, `src/main.js` pour le navigateur). Après la première page, la navigation reste côté client.
- Une vue charge ses données par un `await` en haut de son `setup` : le serveur l'attend, et le client la reçoit déjà chargée, sans refaire l'appel (les réponses lues au rendu sont embarquées dans la page). Les rechargements suivants (recherche, défilement, changement de classement) ne sont pas attendus.
- Une vue déclare son titre, sa description, son adresse canonique, son image de partage et son fil d'Ariane avec `useHead` (`src/page.js`) ; renvoyer `null` donne une 404. Une page non indexée ne déclare que son titre. Une adresse à corriger passe par `useCanonical`, qui devient une redirection 301 côté serveur.
- Les listes et les classements ont leur image de partage, dessinée à la demande sous `/og/l/<liste>.png` et `/og/l/<liste>/u/<trainer>.png` (`src/share-image.js`, côté serveur seulement). Son contenu et son empreinte (`?v=`) viennent de la même carte (`src/share.js`) : changer ce qu'elle montre change son adresse. Le texte y est tracé en vecteurs avec `opentype.js`, car sharp ignore les polices fournies par l'app.
- Aucun état propre à un utilisateur au niveau d'un module : la session (`useSession()`) et l'API (`useApi()`) sont créées pour chaque rendu. Les états propres au navigateur (`outbox`, `network`, `toast`, `loading`) ne sont modifiés qu'après le montage, et les API du navigateur (`window`, `localStorage`…) ne servent que dans `onMounted`, un gestionnaire d'événement ou `src/main.js`.
- Les fenêtres (`BottomSheet`) se téléportent dans `#sheets`, que le serveur remplit à part.

## Données

- Le catalogue des umas vit hors du dépôt et du build, dans `data/` : `umas.json` et les images `umas/*.webp` et `umas/faces/*.webp`. `scripts/sync-umas.js` le génère ; en production, le timer systemd `umatier-sync` (`deploy/`) le relance chaque nuit, sans rebuild ni redémarrage. Ne jamais modifier `data/` à la main.
- La synchro lit les personnages sur le site officiel JP (qui sépare umas et autres personnages), la sortie Global d'un personnage sur l'API Kuroco du site Global, celle d'une tenue de carte dans la date de sortie anglaise de GameTora, et les visuels sur GameTora (à défaut, sur le site JP). Les tenues de concert partagées et d'anniversaire ne sont pas reprises ; un thème GameTora devient un groupe à partir de 5 tenues.
- Si la synchro trouve moins de 90 % des tenues du catalogue précédent, elle échoue sans rien supprimer ni réécrire : un site source a sûrement changé. L'échec passe le service en `failed`, ce qui déclenche une alerte Cerbère.
- Le serveur relit `data/umas.json` dès qu'il change et le sert sous `/catalog.json?v=<empreinte>` ; le client le charge avant d'hydrater la page (`setCatalog`, `src/catalog.js`). Les fonctions du catalogue ne servent donc qu'une fois l'app lancée, jamais au chargement d'un module.
- Les images d'umas et les fichiers de `/assets/` sont servis en cache navigateur immuable (Nginx sur hadès) : une image ne s'affiche que par `imageOf` ou `faceOf`, dont l'adresse porte l'empreinte de son contenu (`?v=`), calculée par la synchro (`versions` du catalogue). Une image changée sous le même nom change donc d'adresse.
- Une uma s'affiche en entier, dans un carré à fond transparent (`imageOf`) ; seuls les avatars des trainers utilisent le visage recadré (`faceOf`, prop `face` de `UmaPortrait`), généré pour les tenues Uniform, Racing, Alt et les autres personnages. On choisit son avatar parmi les Racing, les Alt et les autres personnages ; les visages Uniform restent générés pour les profils qui en ont un.
- Chaque tenue porte son recadrage (`crop`), calculé par la synchro ; les échantillons des groupes (`samples`) et des autres personnages (`others`) en dépendent et sont choisis à la synchro, pas dans l'app. La même règle de placement gauche/centre/droite (`shared/spread.js`) dispose dans l'app les aperçus des cartes de liste.
- Identifiants de tenue : `<perso>-uniform`, `<perso>-racing`, `<perso>-casual`, `<perso>-other` pour les personnages secondaires, et l'identifiant de carte GameTora pour les tenues Alt. Un perso absent de GameTora prend son slug du site officiel comme identifiant.
- Le filtre Global/JP est appliqué côté client (`isVisible`) : les classements stockent toutes les tenues, y compris celles masquées.

## Pièges

- Une liste n'appartient à personne : sa création insère aussi un classement vide pour son créateur, et un trigger supprime la liste quand son dernier classement disparaît.
- L'unicité des noms de liste repose sur `title_key` (minuscules, sans accents ni ponctuation), calculé par `shared/text.js`. Les adresses utilisent ce même calcul (`slugOf`) : `/l/<liste>` et `/l/<liste>/u/<trainer>`, où le trainer est son nom en minuscules. L'API accepte aussi l'identifiant à la place du nom, pour les anciens liens.
- La connexion est servie par Better Auth sous `/api/auth/…` (`api/auth/[...path].js`), sans son SDK client : `src/session.js` appelle directement `/sign-in/social`, `/get-session` et `/sign-out`. La session vit dans un cookie ; l'API, elle, n'accepte que le jeton JWT que `get-session` renvoie dans l'en-tête `set-auth-jwt` (plugin `jwt`), envoyé en `Authorization: Bearer`. Au rendu, le serveur appelle lui-même `get-session` et l'API en local, avec le cookie du visiteur.
- Les tables de Better Auth (`user`, `session`, `account`, `verification`, `jwks`) sont dans `schema.sql` ; les identifiants des utilisateurs sont des UUID, et `profiles.user_id` les contient.
- Le client ne peut rien importer depuis `api/` : en dev, toute requête `/api/…` part vers l'API. Le code commun vit dans `shared/`.
- En production, `server/index.js` sert `api/`, le plan du site et toutes les pages, rendues par `dist/server/entry-server.js` dans `dist/index.html` : il faut donc un build avant de le lancer. Nginx ne sert lui-même que les fichiers statiques. En local, Vite (`npm run dev`) fait de même avec `dev/api-plugin.js` et `dev/ssr-plugin.js` ; la mise en page commune est dans `server/render.js`.
- Une adresse inconnue renvoie la page d'accueil avec un code 404, tout comme une liste, un trainer ou un classement inexistant.
- L'app n'a plus de service worker. `public/sw.js` reste publié pour désinstaller l'ancien et vider ses caches sur les appareils déjà passés sur l'app : ne pas le supprimer.

## Tester l'API sans compte Google

Lancer `npm start` sur un Postgres local jetable, avec un `BETTER_AUTH_SECRET` quelconque et des identifiants Google factices. Pour obtenir une session, un script à part crée un compte avec la même base et le même secret, mais avec `emailAndPassword` activé (`auth.api.signUpEmail(…, asResponse: true)`) ; son cookie, passé à `/api/auth/get-session`, renvoie le jeton de l'API dans `set-auth-jwt`.
