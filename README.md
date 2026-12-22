# Gaspard Grandpied

Jeu de plateforme cartoon et grinçant : Gaspard, un lapin insomniaque aux pieds démesurés, pille le potager du père Labêche.
**Jouer en ligne : https://adrienmarchiset.github.io/gaspard-grandpied/**

15 niveaux de difficulté croissante, 3 ou 4 moments difficiles par niveau, un boss à chaque fin, musique 8 bits générée en direct.

![Aperçu](docs/apercu.png)

## Règles
- Ramasser des carottes remplit la **jauge**. Pleine, elle ouvre le terrier du boss. La carotte dorée vaut 5.
- **Vol** : maintenir la touche aux oreilles. L'énergie se recharge au sol.
- **Crottes** : elles détruisent taupes, frelons, chiens et chats, et blessent les boss. La bêche du jardinier s'évite.
- **Souffle** : 8 secondes de course sans pause et Gaspard tombe, étourdi 3 secondes.
- Trois étoiles par niveau : boss vaincu, 80 % des carottes, aucun K.-O.

## Commandes
Tactile : flèches, Saut, Vol, Crottes. Clavier : flèches (ou Q/D), Espace, Maj ou F, C ou Entrée, Échap pour la pause.

## Code
- `src/niveaux.js` : les 15 niveaux ; `src/moteur.js` : physique et ennemis ; `src/combats.js` : les 15 boss.
- `src/gfx.js`, `heros.js`, `ennemis.js`, `boss.js` : personnages dessinés en vectoriel ; `src/decor.js`, `rendu.js` : décors et affichage.
- `src/audio.js` : musiques et bruitages ; `src/jeu.js` : menus, commandes, sauvegarde.
- `app/` : l'application Android (une WebView plein écran, Android 7.0 et plus).

## Construire
- Version web seule : `python3 tools/assemble.py`, puis ouvrir `dist/index.html`.
- APK et AAB : `PASS=... ./build.sh` (JDK 17+, Python 3 et les jars listés dans le script). La clé `keystore.p12` n'est pas dans le dépôt : il faut la même pour publier des mises à jour.
- Test : `node test/robot.js dieu` fait traverser les 15 niveaux et leurs boss par un robot qui compte les coups reçus sans mourir.

Polices Creepster et Nunito sous licence SIL OFL (voir `licences/`).
