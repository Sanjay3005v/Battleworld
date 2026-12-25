# Battleworld — Antigravity Project Guide

This repository (`Sanjay3005v/Battleworld`) is worked on across multiple devices using the same Antigravity account. Keep project-level agent instructions here so both devices stay in sync via Git.

## Stack & Commands

- **Framework**: React 19, TypeScript, Vite, Tailwind CSS v4, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), Framer Motion, Zustand
- **Install**: `npm install`
- **Dev server**: `npm run dev`
- **Type-check & build**: `npm run build` (`tsc -b && vite build`)
- **Lint**: `npm run lint` (`oxlint`)
- **Preview**: `npm run preview`

## Project Data & Assets

- `src/data/regions.json` — 26 Battleworld domains, rulers, summaries, history, lore, events, and wiki links
- `src/data/mapPositions.ts` — `[x%, y%]` coordinates on the 2D Battleworld atlas (`public/maps/battleworld-map.webp`)
- `src/data/characters.json` — 35 champions and stats, with `320x480` WebP portraits in `public/characters/`

## Multi-Device & Vercel CI/CD Workflow

1. **Sync before editing**: Always run `git pull` (or `git pull --rebase`) before starting work on either device to avoid divergence.
2. **Verify before pushing**: Run `npm run lint` and `npm run build` before committing and pushing.
3. **Vercel CI/CD**: Pushing to `main` (or feature branches) triggers Vercel CI/CD deployments.
4. **Keep agent config in Git**: Put any shared project rules or skills in `AGENTS.md` or `.agents/` so both devices pick them up automatically on pull.
