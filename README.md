# Los Brutalos Quest : l'Open Space Maudit

Petit jeu d'exploration façon Zelda / Pokémon dans des bureaux en U, avec des mini-jeux.
HTML, CSS et JavaScript, sans installation ni compilation.

## Jouer en local

Les modules JavaScript ont besoin d'un petit serveur (ouvrir `index.html` par double-clic ne marche pas) :

```bash
python3 -m http.server 8123
```

Puis ouvrir http://localhost:8123

Accès direct à un mini-jeu : `?jeu=tofu`, `?jeu=toilet`, `?jeu=skate`, `?jeu=bebe` ou `?jeu=padel`.

## Mettre en ligne sur GitHub Pages

1. Créer un dépôt GitHub et y envoyer le contenu de ce dossier (`index.html` à la racine).
2. Dans le dépôt : **Settings → Pages → Build and deployment**, choisir **Deploy from a branch**, puis `main` et `/ (root)`.
3. Une minute plus tard, le jeu est sur `https://<compte>.github.io/<depot>/` (ici : https://alexdreano.github.io/brutalos/).

Le site est public pour qui a le lien. La page demande aux moteurs de recherche de ne pas l'indexer.
Une connexion est nécessaire en jeu : three.js vient de jsDelivr et les polices de Google Fonts.

## Où modifier quoi

| Quoi | Fichier |
| --- | --- |
| Dialogues, apparence et position des personnages clés | `js/data/personnages.js` |
| Collègues qui se plaignent | `js/data/collegues.js` |
| Plan des bureaux (murs, bureaux, meubles, portiques) | `js/world/map.js` |
| Réglages du tofu (objectif, vitesse, paliers) | haut de `js/minigames/tofu.js` |
| Réglages du concert (vitesse, pannes, séquence de l'ampli) | haut de `js/minigames/toilet.js` |
| Réglages du skate (durée, défis, vitesse) | haut de `js/minigames/skate.js` |
| Réglages du bébé (durée de la nuit, hurlements) | haut de `js/minigames/bebe.js` |
| Réglages du padel (niveau des adversaires) | haut de `js/minigames/padel.js` |
| Commandes tactiles (téléphone, tablette) | `js/touch/games.js`, `js/touch/touch.js`, `css/touch.css` |
| Le morceau | `js/minigames/toilet-song.js` |
| Ajouter un mini-jeu | mode d'emploi dans `js/minigames/index.js` |

Les commandes sont les mêmes sur les claviers AZERTY et QWERTY. L'aperçu affiché quand on partage le lien est `img/apercu.jpg` (balises `og:` de `index.html`, à adapter si l'adresse change).

Sur téléphone et tablette, une ligne de `index.html` charge en plus la couche tactile (`js/touch/`). Elle envoie aux jeux les mêmes touches que le clavier, sans modifier leurs fichiers. Un ordinateur ne la télécharge jamais.

La progression et les records sont enregistrés dans le navigateur de chaque joueur.
