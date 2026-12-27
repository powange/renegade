# Créer sa propre règle

Une règle maison est une courte séquence du film : quelques phrases, des bruitages, une animation. Elle s'ajoute à la liste avec son interrupteur, se déplace comme les autres, et suit dans les sous-titres et l'export MP4.

> **Sans écrire de code :** ouvre [l'atelier](https://renegade.juggling-convention.com/editeur.html) dans Chrome ou Edge, sur un ordinateur. Tu places les personnages à la souris, tu enregistres ta voix et tu cales les bruitages. « Télécharger ou proposer » explique la suite. Ce tutoriel sert à aller plus loin : la voix du présentateur, ou des dessins à toi.

Pour la suite, il faut un ordinateur, un éditeur de texte et un peu de curiosité : l'animation s'écrit en JavaScript. Pas besoin d'être développeur, on part d'un modèle qui marche et on le modifie.

**Sommaire** : [1. Installer](#1-installer) · [2. Copier le modèle](#2-copier-le-modèle) · [3. Écrire les phrases](#3-écrire-les-phrases) · [4. Faire la voix](#4-faire-la-voix) · [5. Placer les bruitages](#5-placer-les-bruitages) · [6. Animer](#6-animer) · [7. Vérifier et proposer](#7-vérifier-et-proposer) · [En cas de problème](#en-cas-de-problème)

## 1. Installer

1. **Le kit** : [télécharge le ZIP](https://github.com/powange/renegade/archive/refs/heads/main.zip) et décompresse-le.
2. **Python** 3.10 ou plus récent : [python.org/downloads](https://www.python.org/downloads/). Sous Windows, coche **Add python.exe to PATH** pendant l'installation.
3. **Un éditeur de texte** : [Visual Studio Code](https://code.visualstudio.com/) est gratuit et signale les fautes de frappe.
4. **Chrome ou Edge** à jour, pour l'aperçu.

Ouvre ensuite un terminal **dans le dossier du kit** (celui qui contient `kit.py`). Dans Visual Studio Code : *Fichier → Ouvrir le dossier*, puis *Terminal → Nouveau terminal*.

> Sous Windows, écris `python` à la place de `python3` dans toutes les commandes.

## 2. Copier le modèle

```
python3 kit.py nouvelle ma-regle
python3 kit.py atelier ma-regle
```

Le nom s'écrit en minuscules, sans accent, avec des tirets. La première commande crée le dossier `regles/ma-regle/`. La seconde ouvre l'**atelier** dans ton navigateur : ta règle, sa ligne de temps, et l'application complète autour.

Laisse l'atelier ouvert. À chaque fois que tu enregistres un fichier, l'aperçu change. S'il y a une erreur, elle s'affiche en rouge avec le numéro de la ligne. Pour l'arrêter : Ctrl+C dans le terminal.

| Dans `regles/ma-regle/` | |
| --- | --- |
| `regle.json` | le nom, les phrases, les bruitages |
| `dessin.js` | l'animation |
| `voix/fr/1.mp3`, `2.mp3`… | une phrase par fichier (l'atelier les crée pour toi) |
| `voix/en/1.mp3`… | la même chose en anglais, si tu veux |
| `sons/` | tes propres bruitages, si le kit ne suffit pas |

## 3. Écrire les phrases

Dans `regle.json` :

```json
{
  "nom": { "fr": "On applaudit chaque passage", "en": "Clap for everyone" },
  "description": { "fr": "Même quand on dormait", "en": "Even if you were asleep" },
  "auteur": "Ton prénom",
  "apres": "canape",
  "phrases": [
    { "fr": "Voici une règle maison !", "en": "Here is a house rule!", "es": "¡Aquí va una regla de la casa!", "pause": 0.6 }
  ]
}
```

- **Deux à cinq phrases courtes** suffisent. Une idée par phrase : 5 à 15 secondes en tout.
- `pause` : le silence après la phrase, en secondes. C'est là que se placent les gags.
- `en` et `es` servent aux sous-titres. Pour que la règle existe aussi dans le film anglais, il faut les textes anglais **et** les voix anglaises.
- `apres` : la règle qui précède la tienne au départ (`intro`, `enfants`, `canape`, `essai`, `filrouge`, `groupe`, `routine`, `clash`, `eau`, `soft`, `exceptionnel`, `next` ou `photo`). Chacun peut changer l'ordre à l'écran : une phrase ne doit donc pas dire « comme on vient de le voir ».
- `debut` et `fin` : les secondes sans voix avant la première phrase et après la dernière.
- `vignette` : le moment, en secondes, montré quand on coche la règle.
- `"mineur": true` retire la règle quand « Interdit aux enfants » est coché.

Attention à la virgule entre deux éléments, et à ne pas en mettre après le dernier.

## 4. Faire la voix

Tant qu'une phrase n'a pas de voix, l'atelier estime sa durée. Tu peux donc commencer par l'animation.

### Au micro

Dans l'atelier, **Enregistrer au micro** sous chaque phrase. Le film lui donne le son du vieux poste, et la met au même volume que le reste. Tu peux aussi déposer tes propres fichiers `1.mp3` ou `1.wav` dans `voix/fr/`.

### Avec la voix du film, sans rien installer

Dans [l'atelier](https://renegade.juggling-convention.com/editeur.html), clique sur une phrase, puis sur **Demander la voix du présentateur**. Une demande GitHub s'ouvre, déjà remplie : il suffit de l'envoyer (compte gratuit). GitHub génère trois versions de chaque phrase, et l'atelier les récupère tout seul. Une demande contient six phrases au plus, et tout le monde peut la lire.

### Avec la voix du film, sur ton ordinateur

> Règle faite dans l'atelier ? Installe d'abord le kit ([étape 1](#1-installer)), décompresse ta règle dans le dossier `regles/`, puis suis les étapes ci-dessous. Tu peux ensuite reprendre les fichiers de `voix/fr/` dans l'atelier avec « Choisir un fichier ».

La voix du présentateur est une voix de synthèse. Ton ordinateur peut lui faire dire tes phrases, sans service en ligne et sans compte.

Il faut environ 12 Go de disque et 8 Go de mémoire (16 Go sur un processeur d'avant 2022 environ, sans carte graphique). Une carte graphique NVIDIA accélère beaucoup, mais n'est pas obligatoire : sans elle, compte de quelques secondes à une minute ou deux par phrase, selon l'ordinateur.

```
python3 -m venv outils
source outils/bin/activate
pip install qwen-tts
```

Sous Windows, la deuxième ligne devient `outils\Scripts\activate`. Le terminal affiche alors `(outils)` au début de la ligne. À refaire à chaque nouveau terminal, juste avant de générer des phrases.

```
python3 kit.py voix ma-regle
```

La première fois, le modèle se télécharge (4,5 Go). Ensuite, chaque phrase est dite trois fois. Dans l'atelier, écoute les prises et **garde** la plus joyeuse.

| Tu veux | Commande |
| --- | --- |
| refaire la phrase 2 | `python3 kit.py voix ma-regle --phrase 2 --graine 2` (change le nombre pour avoir d'autres prises) |
| plus de choix | `python3 kit.py voix ma-regle --prises 6` |
| l'anglais | `python3 kit.py voix ma-regle --langue en` |

Un mot est mal prononcé ? Écris-le comme il se prononce dans `dire`. Le sous-titre, lui, ne change pas :

```json
{ "fr": "Pas de staff ball !", "dire": { "fr": "Pas de staffe bol !" } }
```

« Renegade » est déjà prononcé à l'anglaise, tu peux l'écrire normalement. En français, « trick » est toujours dit « tricks », même au singulier.

> N'imite pas la voix d'une vraie personne sans son accord.

## 5. Placer les bruitages

Écoute-les sur [la page du kit](https://renegade.juggling-convention.com/kit.html), puis utilise leur nom :

```json
"sons": [
  { "son": "boing", "phrase": 2, "moment": "fin", "decalage": 0.1, "volume": 0.4 }
]
```

- `phrase` : le numéro de la phrase qui sert de repère.
- `moment` : `"debut"`, `"fin"`, ou un nombre entre 0 et 1 (`0.5` = au milieu de la phrase).
- `decalage` : en secondes, après ce moment (ou avant, avec un nombre négatif).
- `volume` : `0.3` discret, `0.5` normal, `0.8` fort. Pour les sons `musique-…`, `1` est le volume du film.

Un clic sur la ligne de temps de l'atelier te donne le `moment` ou le `decalage` à recopier. Si tu refais une voix plus longue, les sons suivent tout seuls.

Pour ajouter un son à toi, dépose le fichier dans `regles/ma-regle/sons/` (`pouet.mp3`), appelle-le `"pouet"`, et note son origine : `"credits": "pouet : BigSoundBank, CC0"`. Les banques conseillées sont sur la page du kit.

## 6. Animer

`dessin.js` contient une fonction, `dessine`, appelée douze fois par seconde. On lui donne le temps `t`, elle renvoie le dessin de cet instant. Un mouvement, c'est donc un nombre qui dépend de `t`.

```js
function dessine(t, { debut, fin, dans, dur, parle }) {
  let s = set(620);                                       // le décor
  if (t > debut(2)) s += guy({ ...lea, x: 690, y: 852, s: 1.05, ...cascade(t) }); // Léa jongle dès la phrase 2
  s += guy({ ...host, x: 1165, y: 856, e: parle(t), ...present(0) });             // le présentateur
  return s + curtain() + crowd(t, 0) + irisIO(t, dur, 690, 600);
}
```

Les repères suivent la voix : `debut(2)`, `fin(2)`, `dans(2, 0.5)` (au milieu de la phrase 2). Évite les secondes écrites en dur, qui ne bougent pas quand tu changes une phrase.

Ce qui est dessiné en dernier passe devant. L'image mesure 1440 × 1080, et les pieds touchent le sol vers `y: 852`.

Quelques outils pour bouger :

| | |
| --- | --- |
| `mix(a, b, u)` | va de `a` à `b` quand `u` va de 0 à 1 |
| `ease(u)` | adoucit le départ et l'arrivée : `mix(-150, 690, ease((t - debut(2)) / 0.8))` |
| `back(u)` | dépasse un peu puis revient, parfait pour faire surgir un objet |
| `Math.sin(t * 4)` | balance entre -1 et 1 |
| `during(t, a, b)` | vrai entre les moments `a` et `b` |
| `tr('TEXTE')` | traduit un texte dessiné (`T`, `burst`, `tampon` et les autres le font déjà) |

[La page du kit](https://renegade.juggling-convention.com/kit.html) montre les personnages, les poses, les objets et les effets, avec le code à copier. Le modèle est commenté ligne par ligne, et les séquences du film sont dans `src/clips.js`. Tu peux aussi dessiner tes propres formes en [SVG](https://developer.mozilla.org/fr/docs/Web/SVG/Tutorials/SVG_from_scratch/Paths).

Pour que ta séquence ressemble au reste du film :

- garde le fond (`set`), le rideau, le public et le rond noir de début et de fin (`irisIO`) ;
- utilise seulement les couleurs `C.red`, `C.must`, `C.cream`… ;
- écris les textes dessinés en français dans `dessin.js`, et leur traduction dans `"textes"` (`regle.json`) ;
- laisse libre le bas de l'image, pour les sous-titres.

## 7. Vérifier et proposer

```
python3 kit.py verifier ma-regle
```

La commande liste ce qui bloque (**ERREUR**) et ce qui pourrait être mieux (*remarque*). Avec [Node.js](https://nodejs.org/) installé, elle dessine aussi toutes les images.

Regarde une dernière fois ta règle au milieu du film : dans l'atelier, appuie sur **Play**.

Pour la proposer, il faut un compte [GitHub](https://github.com/signup) (gratuit). Tout se fait dans le navigateur :

1. Sur [github.com/powange/renegade](https://github.com/powange/renegade), appuie sur **Fork**, puis **Create fork** : tu obtiens ta copie.
2. Dans ta copie, ouvre le dossier `regles`, puis **Add file → Upload files**.
3. Glisse ton dossier `ma-regle` entier dans la page (sans les dossiers `prises`), puis **Commit changes**.
4. Appuie sur **Contribute → Open pull request**, remplis le formulaire, puis **Create pull request**.

GitHub vérifie ta règle. S'il y a une croix rouge, ouvre **Details** pour lire l'erreur, corrige, et envoie de nouveau tes fichiers au même endroit : la proposition se met à jour. Une fois acceptée, ta règle est en ligne pour tout le monde. Chacun la coche ou non selon sa soirée.

Tu veux seulement ta règle pour ta soirée, sans la proposer ? L'atelier contient toute l'application : **Exporter en MP4** te donne le film. Ou bien `python3 build.py mon-film.html` crée une page qui marche sans internet.

## En cas de problème

| Problème | Solution |
| --- | --- |
| `python3` n'est pas reconnu | Essaie `python` ou `py`. Sinon, réinstalle Python en cochant **Add python.exe to PATH**. |
| `can't open file 'kit.py'` | Le terminal n'est pas dans le dossier du kit. |
| L'atelier affiche « ne répond pas » | Relance `python3 kit.py atelier ma-regle`. |
| « Il manque un outil » pour la voix | Active l'environnement (`source outils/bin/activate`), puis `pip install qwen-tts`. |
| `pip install qwen-tts` échoue | Essaie avec Python 3.12, la version conseillée par les auteurs du modèle. |
| « SoX could not be found » ou « flash-attn is not installed » | Ce sont de simples avertissements : ignore-les. |
| L'ordinateur n'a pas assez de mémoire | Ferme les autres programmes, ou enregistre-toi au micro. |
| Une phrase est coupée ou bizarre | Génère d'autres prises avec un autre `--graine`, ou coupe la phrase en deux. |
