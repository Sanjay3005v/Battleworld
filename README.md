# BATTLEWORLD: The Atlas of Doom

An interactive Battleworld explorer for the patchwork planet from **Secret Wars (2015)**, built with React, TypeScript, Framer Motion, Zustand, and Tailwind CSS.

## Features

- **Interactive 2D Battleworld Atlas**: High-resolution cartographic map (`public/maps/battleworld-map.webp`) framed in an elliptical projection with smooth drag-to-pan, scroll-to-zoom, and animated domain flight.
- **26 Clickable Domains**: Hover any domain for a comic tooltip or click to fly there and open its dossier.
- **Thor Corps Patrol**: Animated glowing lightning sprites patrolling routes between domains across Battleworld.
- **Comic-Book Detail Panel**: Slide-in side panel (bottom sheet on mobile) with Overview, History, Lore, Characters, and Events tabs, halftone overlays, danger-level meters, and onomatopoeia pop-ups.
- **Character Portrait Dossier & Power Grid**: Every champion features a standardized `320×480` WebP comic portrait (`public/characters/<id>.webp`) alongside an interactive SVG hexagon stat chart.
- **Search, Random Domain, Survival Quiz & Ambient Audio**: Search regions or characters, spin to a random domain, take the 5-question *"Which Domain would you survive in?"* quiz, or toggle synthesized Web Audio ambient sound.

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

To create a production build:

```bash
npm run build
```

## Editing Content

All lore, coordinates, and character data live in local JSON/TS files:
- `src/data/regions.json` — 26 Battleworld domains, rulers, original summaries, history, lore, events, and wiki links.
- `src/data/mapPositions.ts` — `[x%, y%]` coordinates mapping every domain onto the 2D Battleworld atlas.
- `src/data/characters.json` — 35 champions with powers, affiliations, original bios, 1–7 power grid stats, and `imageUrl` pointing to `public/characters/*.webp` (`320×480` WebP portraits).

## Legal Notice

Unofficial fan project. Not affiliated with or endorsed by Marvel. Characters and names are trademarks of their respective owners.
