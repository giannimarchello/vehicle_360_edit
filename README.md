# Vehicle 360 - Editeur

Editeur pour la visite interactive de vehicule en 360 degres : upload et reordonnancement des images (vue exterieure sequentielle et panorama interieur), placement de hotspots par double-clic, et previsualisation en temps reel via le meme viewer que [vehicle_360_view](../vehicle_360_view).

## Table des matieres

- [Fonctionnalites](#fonctionnalites)
- [Stack technique](#stack-technique)
- [Installation](#installation)
- [Structure du projet](#structure-du-projet)
- [Architecture](#architecture)
- [Donnees vehicule](#donnees-vehicule)
- [Configuration](#configuration)
- [Scripts disponibles](#scripts-disponibles)
- [Qualite et CI](#qualite-et-ci)

## Fonctionnalites

- **Exterieur 360** : rotation du vehicule par glissement (drag), zoom par slider/boutons/pinch (les trois pilotent la meme valeur), navigation clavier (fleches).
- **Interieur 360** : panorama equirectangulaire rendu dans une sphere Three.js, controles orbitaux, zoom molette et FOV ajustable.
- **Edition d'images** : upload, suppression et reordonnancement par glisser-deposer des images exterieures et des panoramas interieurs, depuis le panneau lateral.
- **Edition de hotspots** : double-clic sur la vue (exterieure ou interieure) pour placer un hotspot, modale de confirmation avec upload de la vignette, suppression depuis la liste laterale.
- **Preloading progressif** : la premiere image exterieure (marquee `current`) bloque l'affichage, les autres se chargent en arriere-plan avec une progression affichee.
- **Plein ecran** : bascule en mode plein ecran via l'API Fullscreen du navigateur, avec detection de la sortie par Echap.
- **Etats vides** : ecrans d'invitation a l'upload quand aucune image/scene n'existe encore.
- **Responsive** : panneau lateral en tiroir sous le breakpoint mobile.

## Stack technique

| Categorie | Technologie |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 5 |
| 3D | Three.js, React Three Fiber, Drei |
| Gestes | @use-gesture/react (drag, pinch) |
| Styles | Tailwind CSS 4 |
| Icones | Lucide React |
| Tests | Vitest, Testing Library |

## Installation

```bash
npm install
npm run dev
```

L'application sera accessible sur `http://localhost:5173`.

## Structure du projet

```
src/
  constants.ts               # Constantes globales (FOV, sphere, timings, breakpoints)
  types.ts                   # Types partages (Scene, SceneFlat, HotspotLinkData...)
  mockup_vehicle.json        # Donnees de depart (scenes flat + scenes 360)
  App.tsx                    # Point d'entree : layout editeur (sidebar + viewer + modale)
  main.tsx                   # Bootstrap React avec ErrorBoundary

  context/
    EditorContext.tsx        # Etat global editable : scenes, hotspots, vue active, CRUD images

  hooks/
    useHotspotEditor.ts       # Logique de la modale de creation de hotspot (upload, drag&drop)
    useSliderGesture.ts       # Logique complete de la vue exterieure (drag/pinch/clavier)
    useImagePreloader.ts      # Prefetch progressif des images flat (1ere bloquante, reste en fond)
    useFullSize.ts            # Bascule plein ecran, etat derive de l'API navigateur
    useCloseOnCanvasClick.ts  # Ferme un hotspot 3D au clic sur le canvas
    useIsMobile.ts            # Detection du breakpoint mobile (panneau en tiroir)
    useWindowSize.ts          # Suivi de la hauteur de fenetre

  components/
    PanoController.tsx        # Aiguilleur : affiche Flat ou 3D selon contextView
    LeftControls.tsx          # Controles lateraux unifies (zoom + plein ecran, variante flat/3d)
    LoaderContent.tsx         # Contenu de chargement partage (spinner + libelle)
    LoaderDot.tsx             # Indicateur de chargement Three.js (overlay transparent)
    LoadingPage.tsx           # Ecran de chargement initial plein cadre, avec progression
    ErrorBoundary.tsx         # Capture les erreurs React avec bouton de retry

    Editor/
      ViewerFrame.tsx          # Cadre du viewer : bascule "Exterieur 360" / "Interieur 360"
      HotspotEditorModal.tsx   # Modale de creation de hotspot (position, upload vignette)
      SidebarPanel/
        index.tsx              # Panneau lateral (fixe desktop, tiroir mobile)
        SidebarContent.tsx      # Onglets Images / Hotspots
        ImageListFlat.tsx       # Liste des images exterieures : upload, suppression, reorder
        SceneList360.tsx        # Liste des panoramas interieurs : upload, suppression, reorder
        HotspotList.tsx         # Liste des hotspots existants, suppression

    Flat/
      PanoControllerFlat.tsx  # Orchestrateur de la vue exterieure
      Sliders.tsx              # Rendu de l'image courante + gestes drag/pinch/clavier
      HotspotLink.tsx          # Hotspot positionne en CSS sur l'image exterieure
      EmptySliders.tsx         # Etat vide : invitation a uploader des images

    3D/
      PanoController3D.tsx    # Orchestrateur de la vue interieure (Canvas, OrbitControls)
      Scene.tsx               # Sphere texturee + hotspots 3D, etat d'ouverture centralise
      SceneLoader.tsx         # Chargement des textures + pre-init GPU
      Hotspot.tsx             # Point d'interet 3D positionne dans la sphere
      HotspotCameraFocus.tsx  # Animation de focus camera vers un hotspot
      Dolly.tsx                # Ajustement du FOV selon l'aspect ratio
      EmptyScene.tsx           # Etat vide : invitation a uploader un panorama

public/
  images/
    interieur_360.jpg                    # Panorama equirectangulaire interieur (donnee de depart)
    vehicule_exterieur/exterieur_*.jpeg  # Images de rotation exterieure (donnee de depart)
    hotspots/hotspots_*.jpg              # Images detail des hotspots (donnee de depart)
  favicon.svg  
```

## Architecture

### Flux de donnees

```
App
  |-- EditorProvider        etat editable : scenes, scenesFlat, contextView, hotspotEditor
  |     |-- CRUD images/scenes (add/remove/reorder) et hotspots (add/remove)
  |
  |-- SidebarPanel          onglets Images / Hotspots, upload et reordonnancement
  |-- ViewerFrame
  |     |-- PanoController        lit contextView depuis EditorContext
  |           |-- PanoControllerFlat    (si contextView === "flat")
  |           |     |-- Sliders         image courante + drag/pinch/clavier -> index
  |           |     |-- LeftControls    variant="flat" : slider de zoom
  |           |
  |           |-- PanoController3D      (si contextView === "360")
  |                 |-- Canvas (R3F)
  |                 |     |-- Dolly               ajustement FOV
  |                 |     |-- OrbitControls       rotation camera
  |                 |     |-- HotspotCameraFocus  animation vers hotspot
  |                 |     |-- SceneLoader -> Scene + Hotspot(s)
  |                 |
  |                 |-- LeftControls    variant="3d" : boutons +/- FOV
  |
  |-- HotspotEditorModal    ouverte par un double-clic sur la vue (position, upload vignette)
```

`EditorContext` est la source unique de verite editable : chaque composant qui lit ou modifie une scene, une image ou un hotspot passe par `useEditor()`.

### Vue exterieure (Flat)

La vue exterieure affiche une image a la fois parmi la sequence uploadee. `useSliderGesture` convertit les gestes de l'utilisateur (drag souris/tactile, pinch, fleches clavier) en changements d'index, et gere aussi le zoom (slider, boutons, pinch — les trois pilotent la meme valeur `scale`). La sensibilite du drag se base sur la largeur reelle du conteneur (pas de la fenetre), pertinent car le viewer ne prend jamais toute la largeur de l'ecran a cote du panneau lateral.

Le prechargement (`useImagePreloader`) est progressif : seule l'image marquee `current` bloque l'affichage initial, les autres se chargent en arriere-plan.

Un double-clic sur l'image ouvre `HotspotEditorModal` a la position cliquee (en pourcentage de l'image).

### Vue interieure (3D)

La vue interieure projette une texture equirectangulaire sur une sphere inversee (rayon 500, double-sided) a l'interieur de laquelle la camera est placee. `OrbitControls` de Drei gere la rotation de la camera avec damping. Le zoom se fait par molette (clampe entre FOV 10 et 80) et par les boutons +/- des controles lateraux.

`Dolly` ajuste dynamiquement le FOV de la camera a chaque frame pour compenser les differences d'aspect ratio entre le viewport et le ratio 16/9 de reference.

`SceneLoader` charge les textures et pre-initialise le GPU (`gl.initTexture`) pour eviter la saccade au premier rendu.

Un double-clic sur la sphere ouvre `HotspotEditorModal` a la position 3D cliquee (raycasting).

### Hotspots

Les hotspots sont des points d'interet. En 3D, positionnes en coordonnees monde dans la sphere et affiches via un conteneur `Html` de Drei (projete en 2D sur le canvas). En exterieur, positionnes en pourcentage sur l'image courante. Un clic ouvre/ferme le hotspot ; en 3D, `HotspotCameraFocus` interpole en plus le target des `OrbitControls` pour centrer la camera dessus, et un clic sur le canvas (en dehors d'un hotspot) referme celui qui est ouvert.

## Donnees vehicule

Le fichier `src/mockup_vehicle.json` fournit les donnees de depart, chargees dans `EditorContext` au demarrage. Toute modification (upload, suppression, reordonnancement, ajout/suppression de hotspot) vit ensuite en memoire dans le contexte ; les images uploadees sont referencees via `URL.createObjectURL`, elles ne sont pas persistees.

### scenesFlat

```typescript
interface SceneFlat {
  id: number;
  type: "flat";
  current: boolean;              // true pour l'image affichee par defaut
  finalUrl: string;               // chemin ou URL blob vers l'image
  hotspotsImage?: HotspotLinkData[];
}
```

### scenes (360)

```typescript
interface Scene {
  id: number;
  current: boolean;
  finalUrl?: string;              // chemin ou URL blob vers le panorama equirectangulaire
  cameraPos: number[];            // position initiale de la camera [x, y, z]
  hotspotsImage?: HotspotLinkData[];
}

interface HotspotLinkData {
  id: number;
  url: string;                    // image de detail du hotspot
  position: number[];             // coordonnees (pourcentage en flat, [x, y, z] en 3D)
}
```

## Configuration

Les constantes centralisees dans `src/constants.ts` permettent d'ajuster le comportement sans modifier les composants :

| Constante | Valeur par defaut | Description |
|---|---|---|
| `FOV_DEFAULT` | 80 | Champ de vision initial de la camera 3D |
| `FOV_MIN` / `FOV_MAX` | 10 / 80 | Bornes du zoom molette |
| `FOV_STEP` | 10 | Increment des boutons +/- |
| `SPHERE_RADIUS` | 500 | Rayon de la sphere panoramique |
| `SPHERE_WIDTH_SEGMENTS` | 60 | Segments horizontaux de la sphere |
| `SPHERE_HEIGHT_SEGMENTS` | 40 | Segments verticaux de la sphere |
| `AUTOPLAY_INTERVAL_MS` | 150 | Vitesse de l'autorotation exterieure |
| `FLAT_SCALE_MIN` / `MAX` / `STEP` | 100 / 300 / 25 | Bornes et pas du zoom exterieur (slider + boutons) |
| `FLAT_SCALE_OVERFLOW_THRESHOLD` | 3 | Seuil de zoom pour activer le scroll |
| `PINCH_SCALE_MIN` / `MAX` | derives de `FLAT_SCALE_MIN`/`MAX` | Bornes du pinch-to-zoom (memes valeurs que le slider) |
| `FLAT_HOTSPOT_MIN_SCENES` | 40 | Nombre minimum d'images avant d'afficher les hotspots flat |
| `BREAKPOINT_WIDTH` / `HEIGHT` | 780 / 600 | Seuils d'affichage des controles |

## Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de developpement Vite (port 5173) |
| `npm run build` | Typecheck puis build de production |
| `npm run typecheck` | Verification TypeScript (projet + config Vite/Vitest) |
| `npm run lint` | Analyse statique ESLint |
| `npm run test` | Lance la suite de tests (Vitest) |
| `npm run test:watch` | Tests en mode watch |
| `npm run preview` | Preview du build de production |

## Qualite et CI

Un workflow GitHub Actions (`.github/workflows/ci.yml`) execute lint, typecheck, tests et build sur chaque push et pull request vers `main`.

Requis : Node 20 (voir `.nvmrc`).

## Auteur

Gianni MARCHELLO
