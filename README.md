# Renegade

Le dessin animé qui explique les règles d'une Renegade, à lancer en début de soirée. On choisit les règles sur un vieux poste de télé, on appuie sur **Play**, et les séquences s'enchaînent en un seul film.

Le film existe en français et en anglais, avec des sous-titres facultatifs en français, anglais ou espagnol. **Exporter en MP4** crée un fichier vidéo avec les réglages choisis (1440 × 1080, 24 images/s, H.264 et AAC, environ 6 Mbit/s).

Tout tient dans une seule page web : aucun service externe, aucun cookie, aucune donnée envoyée. Le choix des règles reste dans le navigateur. Seule exception : dans l'atelier, « Demander la voix du présentateur » passe par GitHub.

## Mettre en ligne avec Portainer

1. **Stacks → Add stack → Repository**
2. Repository URL : `https://github.com/powange/renegade`, référence `refs/heads/main`, fichier `docker-compose.yml`
3. Seulement si le dépôt devient privé : activer **Authentication**, avec un jeton GitHub qui a le droit de lecture sur ce dépôt (*Contents: read*)
4. **Deploy the stack**

Portainer construit l'image lui-même à partir du dépôt.

### Déploiement automatique

À chaque push sur `main`, GitHub Actions vérifie le film et l'image, puis demande à Portainer de redéployer la stack. À régler une fois :

1. Dans Portainer, sur la stack : activer **GitOps updates**, mécanisme **Webhook**, copier l'adresse, puis enregistrer.
2. Dans GitHub, **Settings → Secrets and variables → Actions → New repository secret** : nom `PORTAINER_WEBHOOK_URL`, valeur l'adresse copiée.

Portainer doit être joignable depuis internet. Il ne redéploie que s'il y a un nouveau commit. Un workflow vert veut dire que Portainer a bien reçu la demande ; le résultat du déploiement se voit dans Portainer.

Sans webhook : **Pull and redeploy** dans la stack.

### Nginx

Aucun port n'est publié sur le serveur. Le conteneur rejoint le réseau Docker `proxy-network`, déjà utilisé par nginx, qui le joint à l'adresse `http://renegade:80`.

Avec Nginx Proxy Manager : *Forward Hostname* `renegade`, *Forward Port* `80`. Avec une configuration nginx écrite à la main :

```nginx
server {
    listen 80;
    server_name renegade.juggling-convention.com;

    location / {
        resolver 127.0.0.11 valid=30s;   # DNS de Docker : suit le conteneur quand il est recréé
        set $cible http://renegade:80;
        proxy_pass $cible;
        proxy_set_header Host $host;
    }
}
```

Il reste à ajouter le certificat HTTPS et à faire pointer le DNS du sous-domaine vers le serveur.

## Sans internet

Le site propose un lien pour télécharger `Regles-Renegade.html`. Ce fichier s'ouvre dans un navigateur, sans connexion.

Pendant le film, bouger la souris ou toucher l'écran affiche les commandes. La ligne de temps montre où commence chaque règle : cliquer ou glisser dessus va à cet instant.

Pendant le film, un appui sur la vidéo affiche ou masque les commandes. Sur téléphone, le film se met en paysage tout seul. L'écran ne se met pas en veille (il faut une adresse en https).

Touches : espace = pause, flèches = séquence précédente ou suivante, Échap = arrêter.

L'export MP4 se fait dans le navigateur, sans rien envoyer, et marche aussi avec cette version. Il demande un navigateur qui sait encoder en H.264 (Chrome, Edge ou Safari à jour, sur un ordinateur) et prend à peu près la durée du film.

## Ajouter une règle maison

Tout le monde peut proposer une règle, sans toucher au reste du film : [le tutoriel](CREER-UNE-REGLE.md) explique tout, du premier essai à la proposition. Les bruitages et les dessins réutilisables sont sur la page `kit.html` du site.

Le plus simple est l'atelier, `editeur.html` sur le site : un éditeur visuel, sans code. Sa règle est un dossier comme les autres, où `regle.json` contient la scène (`"scene"`) à la place de `dessin.js`.

### Les voix demandées depuis l'atelier

Le bouton « Demander la voix du présentateur » prépare un ticket GitHub. `.github/workflows/voix.yml` génère alors trois versions de chaque phrase (`voix/demande.py`), les range 30 jours sur la branche `voix`, répond et ferme le ticket. L'atelier vient les chercher tout seul.

- Limites : 6 phrases de 200 caractères par demande, 10 demandes par jour et par personne. Le texte et la voix sont publics.
- Pour valider chaque demande avant qu'elle parte : mettre `VALIDATION: 'oui'` dans `voix.yml`. Il faut alors poser l'étiquette `voix-ok` sur le ticket. Les demandes du propriétaire du dépôt partent toujours toutes seules.
- Pour tout arrêter : **Actions → Voix demandée depuis l'atelier → Disable workflow**. Pour effacer une voix : supprimer son fichier dans la branche `voix`.

### Accepter une règle proposée

Une règle arrive sous forme de *pull request*. GitHub contrôle les fichiers, dessine toutes les images et joue la règle dans Chrome.

1. Si GitHub demande d'autoriser les vérifications (première proposition de quelqu'un), regarder d'abord l'onglet **Files changed** : seuls des fichiers de `regles/nom-de-la-regle/` doivent avoir changé.
2. Ouvrir **Checks**, puis télécharger `film-a-essayer` : c'est l'application complète avec la nouvelle règle. L'ouvrir dans un navigateur, cocher la règle, appuyer sur **Voir**.
3. Lire `dessin.js`, s'il y en a un (une règle faite dans l'atelier n'en a pas : elle ne contient aucun code). C'est du code, qui tournera dans le navigateur de tous les visiteurs. La vérification refuse ce qui ne sert pas à dessiner, mais elle ne remplace pas un coup d'œil.
4. **Merge** : la règle est en ligne quelques minutes plus tard, éteinte au départ.

Pour la retirer : supprimer son dossier.

## Modifier

| Fichier | Rôle |
| --- | --- |
| `src/liste.js` | les règles proposées et leur ordre |
| `src/clips.js` | l'animation de chaque séquence |
| `src/scenes.js`, `src/rig.js` | décor, accessoires, personnages |
| `src/app.js`, `src/app.css`, `src/page.html` | l'écran de choix et le lecteur |
| `icones/` | l'icône de l'onglet (`icone.svg`, mise dans chaque page), et ses copies pour les anciens navigateurs (`favicon.ico`) et l'écran d'accueil des téléphones (`apple-touch-icon.png`), à refaire si le dessin change |
| `src/export.js`, `lib/` | l'export MP4 |
| `src/textes.json` | toutes les phrases en français, anglais et espagnol (sous-titres) |
| `regles/` | les règles maison, un dossier par règle |
| `src/maison.js` | l'ajout des règles maison et le mélange de leur son dans le navigateur |
| `kit.py`, `src/atelier.js`, `src/kit.html` | les outils pour créer une règle : atelier, voix, vérification, page du kit |
| `src/editeur.js`, `src/editeur.css` | l'atelier, l'éditeur visuel (`python3 build.py --editeur editeur.html`) |
| `src/scene.js`, `src/objets.js`, `src/scene.json` | le dessin des règles faites dans l'atelier, celui des objets, et la liste des gestes, objets et effets |
| `sons.py`, `sons/` | les bruitages du kit, un fichier par son |
| `audio.py`, `sfx.py` | le montage du son et les bruitages |
| `voix/` | les phrases enregistrées (anglais dans `voix/en/`) ; textes lus par la voix dans `textes.json` |

- Changer un dessin ou l'écran : modifier `src/`, puis `python3 build.py` (Python seul, sans dépendance) crée `Regles-Renegade.html`.
- Changer un son : `python3 audio.py` (demande `numpy`, `scipy` et `ffmpeg` ; `fr` ou `en` pour une seule langue), puis `python3 build.py`.
- Ajouter une règle au film lui-même : une entrée dans `CLIPS` (`audio.py`), une fonction dans `src/clips.js`, une ligne dans `src/liste.js`, ses phrases dans `src/textes.json`. Un texte dessiné s'écrit en français et se traduit dans `DESSINS` (`src/scenes.js`).
- Dans `src/liste.js`, `option:1` éteint une règle au départ. `mineur:1` la retire quand « Interdit aux enfants » est coché. L'ordre de `LISTE` est l'ordre de départ du film ; chacun peut le changer à l'écran (flèches ou glisser), sauf l'accueil et « Place au jeu ». Une phrase ne doit donc pas supposer quelle règle précède.
- Après la dernière séquence où l'on enlève un vêtement (vêtements, roue, ménage : `linge:1` dans `src/liste.js`), le film rappelle que les mineurs n'enlèvent aucun vêtement (séquence `mineurs`), sauf si « Précision pour les mineurs » est décochée ou si « Interdit aux enfants » est coché. Aucun personnage mineur n'apparaît dans ces séquences : à garder ainsi.
- `node test.js` dessine toutes les images dans les deux langues, et signale les erreurs et les textes non traduits.
- `node test-navigateur.js page.html ma-regle` joue une règle maison dans Chrome.
- Après un changement dans `sfx.py`, relancer aussi `python3 sons.py`.
- `voix/voix.py` enregistre de nouvelles phrases avec la même voix. Écrire « Rènigueïde » dans le texte à lire pour obtenir « Renegade » à l'anglaise, et « Rennigayde » dans un texte anglais si le mot sort mal.
- `lib/mp4.js` se refait avec `npm i mediabunny @mediabunny/aac-encoder esbuild`, puis `npx esbuild mp4.entry.js --bundle --minify --format=iife --global-name=MP4 --legal-comments=inline --outfile=mp4.js`.

## Origine des contenus

- **Voix** : voix de synthèse créée à partir d'une description écrite, sans imiter une personne réelle, avec [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (licence Apache 2.0).
- **Musique** : composition originale, jouée avec la banque d'instruments FluidR3 GM (licence MIT).
- **Bruitages** : fabriqués par le code de `sfx.py`. Deux sons viennent de vrais enregistrements de Freesound, tous du domaine public (CC0) : les applaudissements (« [Small Crowd Clapping 2](https://freesound.org/s/138114/) », de snakebarney) et la foule (« [Cheer 1 short](https://freesound.org/s/333405/) », de jayfrosting, mélangé à « [Crowd.Yay.Applause.25ppl.Short](https://freesound.org/s/139972/) », de jessepash).
- **Dessins** : originaux.
- **Polices** : Lilita One et Shrikhand (SIL Open Font License, textes dans `fonts/`).
- **Export MP4** : [Mediabunny](https://github.com/Vanilagy/mediabunny) 1.66.8 (MPL 2.0) et son encodeur AAC, tiré de FFmpeg (LGPL 2.1), non modifiés ; licences dans `lib/`.
