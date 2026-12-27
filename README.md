# Sans un mot

Jeu coopératif d'association d'idées à 2 ou 3 joueurs, chacun sur son téléphone, d'après les règles du jeu de société Focus (OldChap Games). Projet personnel, sans lien avec l'éditeur ; ni ses dessins ni ses textes ne sont repris.

- `js/moteur.js` : les règles, sans affichage
- `js/liaison.js` : relie les téléphones (WebRTC), avec [PeerJS](https://peerjs.com) (MIT)
- `js/app.js`, `style.css` : écrans
- `js/images.js`, `images/` : les séries de cartes (`images/aquarelles/` : aquarelles ; `images/` : croquis simples). Le créateur de la partie choisit la série sur l'accueil.

Aquarelles : images créées avec ChatGPT et Gemini, planches d'origine dans `planches/`, découpées par `outils/serie.py`. Croquis : [OpenMoji](https://openmoji.org), recolorés et retouchés, sous licence CC BY-SA 4.0. Polices : Rammetto One et Gabarito (OFL, dans `fonts/`).
