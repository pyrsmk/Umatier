# Umatier

Commandes : voir [DEVELOPMENT.md](DEVELOPMENT.md). La synchro du catalogue passe par la skill `sync-umas`.

## Conventions

- Interface en anglais ; documentation et échanges en français.
- Pas de commentaires dans le code.
- Toutes les marges, espacements et tailles de mise en page utilisent les jetons `--s1`… de `src/styles.css`, multiples de la base `--space` (4 px). Jamais de valeur en dur.
- Les tailles de texte passent par les jetons `--text-*` : `h1` pour les titres de page (via `PageTitle`), `h2` pour les sections, `h3` pour les titres de carte.
- Un élément réutilisable devient un composant de `src/components/` ; les vues ne font qu'assembler.
- L'API répond en anglais avec un `code` stable ; `src/api.js` le traduit pour l'interface.

## Données

- `src/data/umas.json` et `public/umas/*.webp` sont générés par `scripts/sync-umas.js` : ne pas les modifier à la main.
- Identifiants de tenue : `<perso>-uniform`, `<perso>-racing`, `<perso>-casual`, `<perso>-other` pour les personnages secondaires, et l'identifiant de carte GameTora pour les tenues Alt. Un perso absent de GameTora prend son slug du site officiel comme identifiant.
- Le filtre Global/JP est appliqué côté client (`isVisible`) : les classements stockent toutes les tenues, y compris celles masquées.

## Pièges

- Une liste n'appartient à personne : sa création insère aussi un classement vide pour son créateur, et un trigger supprime la liste quand son dernier classement disparaît.
- L'unicité des noms de liste repose sur `title_key` (minuscules, sans accents ni ponctuation), calculé par `api/_lib/text.js`.
- Les réécritures `/l/…` vers `api/share.js` n'existent que sur Vercel ; en local, l'app sert ces routes sans métadonnées de partage.
- Le glisser-déposer annule le déplacement fait par SortableJS dans le DOM avant de mettre à jour les données (`TierRow.vue`), sinon Vue et le DOM divergent.

## Tester l'API sans compte Neon

Pointer `NEON_AUTH_BASE_URL` vers un petit serveur local qui publie un JWKS sous `/.well-known/jwks.json`, et signer des jetons EdDSA avec `jose` (`iss` = origine du serveur, `sub` = identifiant utilisateur). Un Postgres local jetable suffit pour `DATABASE_URL`.
