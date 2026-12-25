# Renegade

Le dessin animé qui explique les règles d'une Renegade, à lancer en début de soirée. On choisit les règles sur un vieux poste de télé, on appuie sur **Play**, et les séquences s'enchaînent en un seul film.

Tout tient dans une seule page web : aucun service externe, aucun cookie, aucune donnée envoyée. Le choix des règles reste dans le navigateur.

## Mettre en ligne avec Portainer

1. **Stacks → Add stack → Repository**
2. Repository URL : `https://github.com/powange/renegade`, référence `refs/heads/main`, fichier `docker-compose.yml`
3. Seulement si le dépôt devient privé : activer **Authentication**, avec un jeton GitHub qui a le droit de lecture sur ce dépôt (*Contents: read*)
4. Facultatif : variable d'environnement `PORT` (8080 par défaut)
5. **Deploy the stack**

Portainer construit l'image lui-même à partir du dépôt. Pour mettre à jour : **Pull and redeploy**.

L'application répond ensuite en HTTP sur `http://serveur:8080`. Pour `renegade.juggling-convention.com`, il reste à :

- faire pointer le DNS du sous-domaine vers le serveur ;
- ajouter dans le reverse proxy (Nginx Proxy Manager, Traefik, Caddy…) une règle qui envoie ce nom vers le port 8080, avec un certificat HTTPS.

## Sans internet

Le site propose un lien pour télécharger `Regles-Renegade.html`. Ce fichier s'ouvre dans un navigateur, sans connexion.

Touches pendant le film : espace = pause, flèches = séquence précédente ou suivante, Échap = arrêter.

## Modifier

| Fichier | Rôle |
| --- | --- |
| `src/liste.js` | les règles proposées et leur ordre |
| `src/clips.js` | l'animation de chaque séquence |
| `src/scenes.js`, `src/rig.js` | décor, accessoires, personnages |
| `src/app.js`, `src/app.css`, `src/page.html` | l'écran de choix et le lecteur |
| `audio.py`, `sfx.py` | le montage du son et les bruitages |
| `voix/` | les phrases enregistrées ; textes dans `voix/textes.json` |

- Changer un dessin ou l'écran : modifier `src/`, puis `python3 build.py` (Python seul, sans dépendance) crée `Regles-Renegade.html`.
- Changer un son : `python3 audio.py` (demande `numpy`, `scipy` et `ffmpeg`), puis `python3 build.py`.
- Ajouter une règle : une entrée dans `CLIPS` (`audio.py`), une fonction dans `src/clips.js`, une ligne dans `src/liste.js`.
- `node test.js` dessine toutes les images de toutes les séquences et signale les erreurs.
- `voix/voix.py` enregistre de nouvelles phrases avec la même voix.

## Origine des contenus

- **Voix** : voix de synthèse créée à partir d'une description écrite, sans imiter une personne réelle, avec [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (licence Apache 2.0).
- **Musique** : composition originale, jouée avec la banque d'instruments FluidR3 GM (licence MIT).
- **Bruitages** : fabriqués par le code de `sfx.py`, sans échantillon extérieur.
- **Dessins** : originaux.
- **Polices** : Lilita One et Shrikhand (SIL Open Font License, textes dans `fonts/`).
