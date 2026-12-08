---
name: sync-umas
description: Synchronise les personnages et leurs tenues d'Umatier (src/data/umas.json et public/umas/) depuis les sites officiels JP et Global et GameTora. À utiliser quand de nouvelles umas ou de nouvelles tenues sortent, ou qu'un personnage arrive sur le serveur Global.
---

# Synchro des umas

`scripts/sync-umas.js` reconstruit le catalogue de l'app :

- **les personnages** viennent du site officiel JP (`umamusume.jp/character/`), qui sépare les umas des autres personnages ;
- **la sortie Global** d'un personnage vient du site officiel Global (API Kuroco de `umamusume.com/characters/`) ; celle d'une tenue de carte vient de la date de sortie anglaise de GameTora ;
- **les visuels** viennent de GameTora (portraits du jeu) ; à défaut, du site officiel JP (portrait de la liste, ou tenue de course de la fiche). Chaque tenue est enregistrée en entier dans un carré de 256 px, et les tenues Uniform et les autres personnages ont aussi un visage recadré dans `public/umas/faces/` pour les avatars ;
- **les groupes de tenues** : Uniform, Racing, Casual, Alt (toutes les tenues de cartes hors tenue de base), plus un groupe par thème de GameTora comptant au moins 5 tenues. Les tenues de concert partagées et d'anniversaire ne sont pas reprises.

- **le recadrage** de chaque image (`crop` : `none`, `left`, `right`, `both`) se déduit des pixels opaques sur ses bords gauche et droit ; il sert à choisir les échantillons des groupes (hors Uniform) et des autres personnages de la modale « New list ».

Les images existantes ne sont pas retéléchargées ; celles des tenues disparues sont supprimées.

## Étapes

1. Lancer la synchro depuis la racine du projet :

   ```sh
   npm run sync
   ```

   `npm run sync -- --force` retélécharge toutes les images.

2. Lire le bilan affiché : nombre de personnages (umas, autres, sortis en Global), de tenues et par groupe. Les personnages absents de GameTora et les tenues sans visuel sont listés : signaler ceux qui sont nouveaux.

3. Regarder quelques nouvelles images de `public/umas/` (tenue entière) et de `public/umas/faces/` (cadrage du visage).

4. Montrer le bilan à l'utilisateur et proposer un message de commit. Ne jamais committer sans son accord.
