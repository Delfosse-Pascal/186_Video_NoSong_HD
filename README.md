# Galerie locale — Vidéos & Musiques

<!-- bloc-github:debut -->
> 📦 **Dépôt GitHub de la collection « 186_Video_NoSong_HD »** — fichiers texte uniquement ; les médias restent sur le site.

- 🌐 **Site en ligne** : <https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/186_Video_NoSong_HD/index.html>
- 💾 **En local** : copiez le dossier complet (avec les médias) et double-cliquez sur `index.html`.

## 📁 Contenu du dossier

| Dossier | Contenu (premier niveau) |
|---|---|
| racine | HTML : 1 · sous-dossiers (non versionnés) : 4 |
| `.claude/` | code : 1 |
| `assets/` | code : 2 |
| `musique/` | HTML : 2 · audio : 7 |
| `Video/` | HTML : 4 · vidéos : 182 |

## 🚫 Ce que ce dépôt GitHub contient (et ne contient pas)

- Seuls les **fichiers texte** (HTML, CSS, JS, JSON, Markdown, TXT, scripts) de la racine et des sous-dossiers directs sont versionnés, 10 Mo maximum par fichier.
- **Ne sont pas versionnés** : images, audio, vidéos, polices, curseurs, PDF et ebooks, archives, exécutables, ainsi que tous les sous-dossiers de 2e niveau et plus.
- Un clone du dépôt ne contient donc pas les médias : la consultation complète se fait en ligne ou avec une copie locale du dossier.
<!-- bloc-github:fin -->


Site statique HTML/CSS/JS pur, navigable **hors-ligne** via `file://` ou un petit serveur HTTP local. Tout est en français.

## Structure du site

```
/index.html               Page d'accueil avec tuiles vers les galeries
/assets/styles.css        Styles locaux (offline-first)
/assets/app.js            Comportements locaux (toolbar, lightbox, fullscreen, thème, police, musique popup)
/Video/index.html         Galerie vidéos page 1 (50 vidéos)
/Video/page-2.html        Galerie vidéos page 2 (50 vidéos)
/Video/page-3.html        Galerie vidéos page 3 (50 vidéos)
/Video/page-4.html        Galerie vidéos page 4 (32 vidéos)
/musique/index.html       Galerie audio (7 morceaux)
/musique/player.html      Lecteur popup persistant (s'ouvre dans une fenêtre indépendante)
/README.md                Ce fichier
```

Total : **182 vidéos**, **7 morceaux audio**.

## Comment l'ouvrir localement

### Option 1 — Double-clic
Ouvrir `index.html` à la racine dans Chrome / Firefox / Edge. Les vidéos et la musique se lisent directement.

### Option 2 — Petit serveur HTTP (recommandé pour le popup musique)
Certains navigateurs limitent `window.open` quand on est en `file://`. Pour avoir le lecteur popup pleinement fonctionnel, lancer depuis le dossier racine :

```powershell
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000/` dans le navigateur.

## Fonctionnalités

### Barre d'outils (4 boutons centrés, présente sur toutes les pages)
- **Musique** — ouvre `musique/player.html` dans une fenêtre indépendante (`window.open` nommée `bb_music_player`). La fenêtre persiste pendant la navigation : la lecture continue.
- **Police** — cycle entre 5 polices (calligraphique par défaut, sans-serif, monospace, sérif classique, humaniste). Persistance dans `localStorage` (clé `bb_font`).
- **Accueil** — retour à la racine (chemin relatif calculé via `<meta name="bb-depth">`).
- **Mode** — bascule clair / sombre. Persistance dans `localStorage` (clé `bb_theme`). Restaurée par un `<script>` synchrone en haut du `<head>` pour éviter tout flash.

### Galeries vidéo
- Grille adaptative responsive.
- **Miniature** chaque vidéo : la balise utilise `preload="metadata"` + `#t=0.5` dans l'URL pour que le navigateur affiche la première seconde comme aperçu. Le script `app.js` peut aussi générer un `poster` JPEG à la volée via un canvas.
- **Bouton plein écran** ⛶ en haut à droite de chaque miniature (visible au survol). Lance le mode plein écran natif du navigateur.
- **Bouton lecture** ▶ centré au survol.
- **Touche Échap** sort du plein écran natif (gestion par le navigateur).
- **Lightbox** : clic sur une miniature ouvre la vidéo en grand au centre. Échap pour fermer, flèches ◀ ▶ pour naviguer, clic à l'extérieur pour fermer.
- Sous chaque vignette : nom, dimensions (par ex. `3840x2160`), taille du fichier.
- **Pagination** : 50 vidéos par page, liens Précédent / Suivant + numéros.

### Galerie musique
- Liste de 7 morceaux avec lecteur HTML5 natif inline.
- Bouton multicolore animé pour lancer le **popup persistant** :
  - Pistes précédente / suivante.
  - Mode boucle.
  - Mode aléatoire.
  - Contrôle de volume.
  - Liste cliquable des pistes.
  - Reste ouvert pendant la navigation entre les pages (focus si déjà ouvert).

### Variations visuelles
Chaque page utilise un `hero-*` différent (objectif / négatif / cadre / reflet) pour éviter le clone visuel. Animations légères : fade-up des cartes, shimmer du titre, halo du bouton musique multicolore, grain photo et vignettage sur tout le fond.

## Notes sur les ressources externes (§5bis)

Les pages chargent en plus du CSS/JS local :

- `style.css`, `script.js`, `menu.js`, `basedusite.css` depuis `https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/`
- Le favicon depuis la même origine

### A. `menu.js` du CDN
Injecte un `<nav class="menu">` au **début** du premier `<header>` via `header.innerHTML = menuContent + header.innerHTML`. **Effet de bord critique** : la réécriture détruit tous les `addEventListener` directement attachés aux boutons enfants. C'est pour cela que toute la logique des boutons passe par **délégation sur `document`** dans `app.js` — jamais par `getElementById('btn-...').addEventListener(...)`.

### B. `basedusite.css` du CDN
Peut imposer `float`, `display:inline`, `width:auto` sur les `<header>`, `<nav>`, `<ul>`, `<li>`. Le `styles.css` local utilise `body > header.bb-header …` + `!important` pour reprendre la main et imposer le layout en colonne flex (social-menu, nav externe, toolbar empilés et centrés).

### C. Ordre des scripts
`menu.js` et `app.js` sont tous deux `defer`. Source order : `menu.js` AVANT `app.js`. Mais aucune dépendance d'ordre n'est requise grâce à la délégation document.

### D. Anti-flash thème
Un petit `<script>` synchrone en haut du `<head>` de chaque page lit `localStorage.bb_theme` et applique `data-theme` AVANT le rendu, évitant un flash de thème clair sur fond sombre.

### Hors-ligne
Si Internet est coupé, les `<link>` et `<script>` distants échouent silencieusement. Le CSS et le JS locaux suffisent à rendre le site pleinement fonctionnel.

## Encodage des URL

Les noms de fichiers contenant des espaces ou des parenthèses (par ex. `Musique (1).mp3`) sont encodés via `encodeURIComponent` / `%20` / `%28` / `%29` dans tous les `src` et `href`. Test : `Musique (1).mp3` est référencé comme `Musique%20%281%29.mp3` et se charge correctement.

## Compatibilité

Testé pour : **Chrome**, **Firefox**, **Edge** versions récentes. Aucune dépendance à un framework — uniquement HTML5, CSS3, ES5+ vanilla.

---
© Pascal Delfosse — Galerie locale
