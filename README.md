# La La Party

Six mini-jeux contrôlés par la voix, sur téléphone. Chacun utilise la voix autrement :

| Jeu | La voix sert à |
|---|---|
| **La La Pong** | bouger la raquette avec la hauteur, seul, à deux ou en ligne |
| **La La Fly** | voler dans des anneaux qui dessinent un air connu |
| **La La Dragon** | avancer en chantant, se taire quand le dragon ouvre l'œil |
| **La La Hop** | sauter au son, plus haut si le son dure |
| **La La Zen** | tenir une note stable pour rester sur le fil |
| **La La Echo** | répéter une mélodie de plus en plus longue |

**À plusieurs** : le mode soirée enchaîne les cinq jeux solo pour 2 à 6 joueurs sur le même téléphone (chacun garde son calibrage), et chaque jeu a aussi « Jouer à plusieurs ». « Défier un ami » partage un lien `#duel-<jeu>-<graine>-<score>` : le hasard vient de la graine, donc le parcours est identique.

**Défi du jour** : jeu, règle spéciale et parcours tirés de la date (`dailyInfo`), trois essais, trois étoiles (`STARS`), série de jours gardée sur le téléphone. Lien direct : `#defi`.

`games.js` contient les cinq jeux solo et le menu, `games-lang.js` leurs textes ; La La Pong et la détection de la voix sont dans `index.html`. La suite décrit La La Pong.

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

Aucune compilation. `peerjs.min.js` n'est chargé que pour jouer en ligne. Le micro exige `https` (ou `localhost`) :

    python3 -m http.server 8000

puis http://localhost:8000. Sur téléphone, hébergez le fichier en https (GitHub Pages, Netlify…).

L'audio est analysé dans le navigateur ; rien n'est enregistré ni envoyé.
