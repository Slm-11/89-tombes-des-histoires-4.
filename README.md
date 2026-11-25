# Cerdon – Les tombes qui racontent

Mémorial numérique du cimetière de Cerdon (Ain). Site **statique** (HTML / CSS / JavaScript, sans build) :
il se publie tel quel sur GitHub Pages.

## Pages
| URL | Contenu |
|---|---|
| `#accueil` | Présentation |
| `#cimetiere` · `#cimetiere/<id>` | Plan interactif (zoom, déplacement, filtre par nationalité, vue aérienne), fiche, frise |
| `#parcours` · `#parcours/<id>` | Carte animée du parcours + liste des étapes synchronisées, export PDF |
| `#memoire`, `#ressources` | Pages simples |

Bascule FR / EN (drapeaux), recherche par nom avec autocomplétion.

## Ajouter une personne
Tout se passe dans `js/data.js` : copier un objet de `PEOPLE`, changer l'`id`, remplir les champs
(`steps` pour le parcours : `type`, `place` parmi `PLACES`, `title`, `dates`, `text`).
Retirer `sample: true` une fois les données vérifiées.

> ⚠ Les 8 personnes fournies sont des **exemples** (badge « Fiche d'exemple ») : à remplacer par les données historiques vérifiées.

## Images
Si un fichier est absent, une silhouette sépia s'affiche à la place : le site fonctionne sans images.
```
assets/people/<id>/portrait.jpg
assets/people/<id>/etape-1.jpg … etape-N.jpg   (photo de chaque étape du parcours)
```

## Publier sur GitHub Pages
Settings → Pages → *Deploy from a branch* → `main` / `(root)`.

## Tester en local
```
python3 -m http.server 8000   # puis http://localhost:8000
```
L'ancien texte de cahier des charges est conservé dans `PROMPT.md`.
