# La La Pong

Pong contrôlé à la voix, seul contre un robot, à deux sur un téléphone ou en ligne : plus aigu, la raquette monte ; plus grave, elle descend.

## Règles

- **Calibrage** : chaque joueur tient une note grave confortable, puis monte d'une octave. Les 12 demi-tons de *sa* voix couvrent toute la hauteur du terrain, donc une voix grave et une voix aiguë ont exactement la même amplitude à parcourir.
- **Chacun son tour** : un seul micro ne sépare pas de façon fiable deux voix simultanées. Seul le joueur vers qui va la balle (moitié éclairée) contrôle sa raquette ; l'autre se tait.
- **Voix guide** : une voix de synthèse chante la note à reproduire, au calibrage et à chaque échange. Le micro est ignoré pendant ce temps. Activée par défaut, désactivable dans les réglages (roue dentée) ou en pause.
- **20 langues** : la langue du téléphone est choisie automatiquement, modifiable dans les réglages. Les textes sont dans `LANGS` (`index.html`).
- Premier à 5 points. La balle accélère à chaque échange, le service alterne.

## Solo

« Jouer seul » : on affronte un robot, qui se trompe moins souvent quand la vitesse choisie est plus grande.

## En ligne

« Jouer en ligne » : un joueur crée la partie et envoie le lien (ou le code à 5 caractères), l'autre rejoint. Chacun chante dans son propre micro, donc les deux peuvent chanter en même temps.

« Adversaire au hasard » met dans une file d'attente et relie à la première personne qui attend aussi. Sans serveur dédié, la file repose sur 4 identifiants PeerJS connus (`voixpong-file1-0` à `3`) : le premier arrivé en prend un, le suivant l'appelle. La liaison étant directe, chaque joueur peut voir l'adresse IP de l'autre ; l'écran le signale.

Les téléphones se relient directement en WebRTC via [PeerJS](https://peerjs.com) (`peerjs.min.js`, licence MIT, version 1.5.4). Le serveur public de PeerJS les met en relation, et relaie les données si le réseau empêche la liaison directe. Seules les positions et les scores circulent, jamais le son.

## Lancer

Tout est dans `index.html` (plus `peerjs.min.js`, chargé seulement en ligne), sans compilation. Le micro exige `https` (ou `localhost`) :

    python3 -m http.server 8000

puis http://localhost:8000. Sur téléphone, hébergez le fichier en https (GitHub Pages, Netlify…).

L'audio est analysé dans le navigateur ; rien n'est enregistré ni envoyé.

## Décor 3D

`scene.js` dessine le théâtre avec three.js, sans toucher aux règles. Les personnages et la balle sont dessinés à plat par-dessus (`drawSinger`, `drawBall` dans `index.html`) : pas de déformation, la hauteur à l'écran reste celle du jeu. Si la 3D n'est pas disponible, le jeu revient au dessin à plat. Sur un téléphone lent, la définition puis les ombres baissent d'elles-mêmes.

`three.min.js` est three.js 0.188.0 (licence MIT) réduit aux classes utilisées avec esbuild (`--bundle --minify --format=iife --global-name=THREE`) ; la liste des classes est celle des `T3.*` de `scene.js`.
