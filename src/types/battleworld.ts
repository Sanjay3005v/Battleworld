export type TerrainType =
  | 'citadel'
  | 'wall'
  | 'deadlands'
  | 'cyber'
  | 'arena'
  | 'utopia'
  | 'web'
  | 'gamma'
  | 'suburbia'
  | 'metropolis'
  | 'oceanic'
  | 'medieval'
  | 'gothic'
  | 'mystic'
  | 'neon'
  | 'weird'
  | 'inferno'
  | 'cosmic'
  | 'hydra'
  | 'royal'
  | 'industrial'
  | 'noir'
  | 'western'
  | 'desert';

export interface Region {
  id: string;
  name: string;
  color: string;
  terrainType: TerrainType;
  /** Array of [lat, lon] pairs in degrees defining the spherical domain polygon */
  polygon: [number, number][];
  ruler: string;
  baronOrFaction: string;
  tagline: string;
  summary: string;
  history: string;
  lore: string;
  notableEvents: string[];
  originReality: string;
  characterIds: string[];
  dangerLevel: 1 | 2 | 3 | 4 | 5;
  readMoreUrl: string;
  onomatopoeia?: string;
}

export interface CharacterStats {
  strength: number;
  speed: number;
  intelligence: number;
  durability: number;
  energy: number;
  fighting: number;
}

export interface Character {
  id: string;
  name: string;
  alias: string;
  regionId: string;
  affiliation: string;
  powers: string[];
  bio: string;
  firstAppearance: string;
  stats: CharacterStats;
  imageUrl: string;
  color: string;
}
