/**
 * Exact [xPct, yPct] coordinates (0-100) on public/maps/battleworld-map.webp
 * aligned to the Secret Wars (2015) Battleworld oval projection.
 */
export interface MapRegionPin {
  /** Primary [x%, y%] on battleworld-map.webp */
  pos: [number, number];
  /** Optional extra [x%, y%] for split domains (e.g., Limbo, Deadlands, The Shield) */
  extraPos?: [number, number][];
  /** Radius in SVG viewBox units (of 3847x1851) for interactive hit area */
  hitRadius?: number;
}

export const MAP_OVAL = {
  // Exact oval bounds in percentage of 3847x1851
  cxPct: 71.85,
  cyPct: 65.5,
  rxPct: 24.85,
  ryPct: 29.3,
};

export const REGION_MAP_PINS: Record<string, MapRegionPin> = {
  doomstadt: { pos: [72.1, 61.8], hitRadius: 68 },
  'the-shield': {
    pos: [65.0, 85.2],
    extraPos: [
      [57.5, 85.8],
      [75.5, 85.0],
      [85.5, 85.6],
    ],
    hitRadius: 56,
  },
  deadlands: {
    pos: [84.0, 90.5],
    extraPos: [[58.0, 90.8]],
    hitRadius: 72,
  },
  perfection: { pos: [62.9, 90.5], hitRadius: 68 },
  'new-xandar': { pos: [73.2, 89.2], hitRadius: 75 },
  greenland: { pos: [71.8, 39.8], hitRadius: 78 },
  egyptia: { pos: [53.9, 53.5], hitRadius: 68 },
  technopolis: { pos: [53.9, 65.5], hitRadius: 62 },
  'valley-of-doom': { pos: [54.9, 59.5], hitRadius: 60 },
  'spider-island': { pos: [58.6, 52.0], hitRadius: 48 },
  weirdworld: { pos: [63.1, 69.2], hitRadius: 68 },
  'kun-lun': { pos: [59.8, 64.5], hitRadius: 52 },
  utopolis: { pos: [64.0, 60.5], hitRadius: 75 },
  'higher-avalon': { pos: [68.0, 64.8], hitRadius: 62 },
  manhattan: { pos: [70.1, 62.3], hitRadius: 48 },
  'hydra-empire': { pos: [76.5, 78.2], hitRadius: 58 },
  'monarchy-of-m': { pos: [78.0, 61.5], hitRadius: 68 },
  'sentinel-territories': { pos: [83.6, 56.5], hitRadius: 68 },
  westchester: { pos: [91.9, 58.2], hitRadius: 60 },
  killville: { pos: [79.8, 56.5], hitRadius: 52 },
  arcadia: { pos: [83.8, 82.0], hitRadius: 56 },
  'bar-sinister': { pos: [83.7, 75.5], hitRadius: 56 },
  limbo: {
    pos: [89.2, 83.5],
    extraPos: [[55.4, 83.5]],
    hitRadius: 72,
  },
  'yinsen-city': { pos: [52.4, 62.2], hitRadius: 46 },
  timely: { pos: [71.2, 67.6], hitRadius: 52 },
  'mondo-city': { pos: [82.6, 64.8], hitRadius: 62 },
};
