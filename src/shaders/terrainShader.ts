import * as THREE from 'three';
import type { TerrainType } from '../types/battleworld';

const TERRAIN_MODE_MAP: Record<TerrainType, number> = {
  citadel: 0,
  wall: 1,
  deadlands: 2,
  cyber: 3,
  arena: 4,
  utopia: 5,
  web: 6,
  gamma: 7,
  suburbia: 8,
  metropolis: 9,
  oceanic: 10,
  medieval: 11,
  gothic: 12,
  mystic: 13,
  neon: 14,
  weird: 15,
  inferno: 16,
  cosmic: 17,
  hydra: 18,
  royal: 19,
  industrial: 20,
  noir: 21,
  western: 22,
  desert: 23,
};

const VERTEX_SHADER = /* glsl */ `
  attribute float aHeight;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying float vHeight;

  void main() {
    vUv = uv;
    vHeight = aHeight;
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uHover;
  uniform float uSelected;
  uniform float uMode;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying float vHeight;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p *= 2.07;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Seamless 3D world-space noise so there are zero UV stretching artifacts
    vec3 sp = normalize(vLocalPos) * 8.0;
    float n = fbm3(sp);
    float nDetail = fbm3(sp * 3.1 + vec3(4.2, 1.7, 8.9));

    vec3 nWorld = normalize(vNormalWorld);
    vec3 sDir = normalize(uSunDir);
    float ndotl = dot(nWorld, sDir);
    float nightMask = smoothstep(0.1, -0.25, ndotl);

    // Grounded natural planetary biome palette + subtle domain tint
    vec3 forestBiome = mix(vec3(0.14, 0.28, 0.16), vec3(0.24, 0.36, 0.20), n);
    vec3 rockBiome   = mix(vec3(0.22, 0.20, 0.18), vec3(0.38, 0.35, 0.31), nDetail);
    vec3 urbanSlate  = mix(vec3(0.15, 0.18, 0.24), vec3(0.26, 0.30, 0.36), nDetail);
    vec3 snowCap     = vec3(0.86, 0.90, 0.94);

    vec3 base = mix(forestBiome, uColor * 0.65, 0.32);
    vec3 emissive = vec3(0.0);

    if (uMode < 0.5) {
      // citadel (Doomstadt): dark emerald marble & gold inlays
      base = mix(vec3(0.09, 0.26, 0.17), vec3(0.18, 0.42, 0.26), n);
      float avenues = smoothstep(0.82, 0.92, abs(sin(sp.x * 3.5)) * abs(sin(sp.z * 3.5)));
      base = mix(base, vec3(0.75, 0.62, 0.24), avenues * 0.55);
      emissive = vec3(0.15, 0.48, 0.28) * (0.2 + 0.1 * sin(uTime * 1.8));
    } else if (uMode > 0.5 && uMode < 1.5) {
      // wall band (The Shield): weathered stone & frozen frontier
      base = mix(vec3(0.22, 0.25, 0.30), vec3(0.38, 0.42, 0.48), nDetail);
    } else if (uMode > 1.5 && uMode < 2.5) {
      // deadlands: charred ash wasteland with faint necrotic cracks
      float cracks = smoothstep(0.47, 0.52, abs(n - 0.5) * 4.5);
      base = mix(vec3(0.10, 0.11, 0.09), vec3(0.22, 0.24, 0.16), 1.0 - cracks);
      emissive = vec3(0.35, 0.65, 0.12) * (1.0 - cracks) * 0.35;
    } else if ((uMode > 2.5 && uMode < 3.5) || (uMode > 13.5 && uMode < 14.5) || (uMode > 8.5 && uMode < 9.5)) {
      // urban / cyber / metropolis (Manhattan, Technopolis, Killville, Yinsen City)
      base = mix(urbanSlate, uColor * 0.55, 0.28);
      float cityCluster = smoothstep(0.55, 0.78, nDetail);
      emissive = mix(vec3(0.95, 0.78, 0.38), uColor, 0.35) * cityCluster * (0.18 + 0.65 * nightMask);
    } else if (uMode > 5.5 && uMode < 6.5) {
      // Spider-Island: dark urban island veined with silver silk
      float web = smoothstep(0.62, 0.72, abs(sin(sp.x * 5.0 + n * 4.0) * sin(sp.z * 5.0)));
      base = mix(urbanSlate, vec3(0.82, 0.84, 0.88), web * 0.55);
    } else if (uMode > 6.5 && uMode < 7.5) {
      // Greenland: rugged moss & gamma-irradiated canyons
      base = mix(vec3(0.12, 0.25, 0.12), vec3(0.24, 0.42, 0.18), n);
      float gammaVein = smoothstep(0.64, 0.78, nDetail);
      emissive = vec3(0.18, 0.78, 0.24) * gammaVein * 0.35;
    } else if (uMode > 9.5 && uMode < 10.5) {
      // Arcadia: lush Mediterranean island + golden beaches
      float shore = smoothstep(0.042, 0.025, vHeight);
      base = mix(vec3(0.16, 0.42, 0.26), vec3(0.82, 0.76, 0.55), shore * 0.75);
    } else if (uMode > 14.5 && uMode < 15.5) {
      // Weirdworld: mystical teal-violet crystal highlands
      base = mix(vec3(0.18, 0.32, 0.42), vec3(0.55, 0.24, 0.48), n);
      emissive = vec3(0.35, 0.65, 0.75) * smoothstep(0.6, 0.8, nDetail) * 0.25;
    } else if (uMode > 15.5 && uMode < 16.5) {
      // Limbo: obsidian volcanic ash + glowing magma rivers
      float lava = smoothstep(0.56, 0.72, nDetail);
      base = mix(vec3(0.13, 0.08, 0.07), vec3(0.95, 0.35, 0.06), lava);
      emissive = vec3(1.0, 0.32, 0.03) * lava * (0.55 + 0.2 * sin(uTime * 2.2));
    } else if (uMode > 16.5 && uMode < 17.5) {
      // New Xandar: cratered cosmic slate & glowing ruins
      base = mix(vec3(0.14, 0.20, 0.28), vec3(0.28, 0.42, 0.55), n);
      emissive = vec3(0.35, 0.75, 1.0) * smoothstep(0.68, 0.82, nDetail) * 0.4;
    } else if (uMode > 19.5 && uMode < 20.5) {
      // Sentinel Territories / Mondo: arctic tundra or steel sprawl
      base = mix(vec3(0.32, 0.34, 0.42), snowCap, smoothstep(0.35, 0.75, n));
    } else if (uMode > 22.5) {
      // Egyptia: warm Sahara dunes & sandstone plateaus
      float dune = sin(sp.x * 3.5 + n * 4.5) * 0.5 + 0.5;
      base = mix(vec3(0.62, 0.48, 0.24), vec3(0.84, 0.70, 0.38), dune);
    } else {
      // Natural continental regions (Avalon, Westchester, K'un-Lun, Valley of Doom, etc.)
      base = mix(mix(forestBiome, rockBiome, nDetail * 0.65), uColor * 0.65, 0.28);
    }

    // Snow-capped mountain peaks above 0.085 elevation
    float peakSnow = smoothstep(0.082, 0.125, vHeight);
    base = mix(base, snowCap, peakSnow * 0.72);

    // Extruded continental cliff skirts
    float cliffMask = smoothstep(0.022, 0.002, vHeight);
    base = mix(base, vec3(0.14, 0.13, 0.12), cliffMask * 0.85);

    // Subtle atmospheric rim & realistic sun lighting
    float light = 0.28 + 0.88 * max(ndotl, 0.0);
    vec3 finalColor = base * light + emissive;

    // Hover & selected highlight
    float highlight = max(uHover * 0.65, uSelected);
    finalColor += mix(uColor, vec3(0.83, 0.69, 0.22), 0.45) * highlight * 0.38;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export function createTerrainMaterial(colorHex: string, terrainType: TerrainType): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uSelected: { value: 0 },
      uMode: { value: TERRAIN_MODE_MAP[terrainType] ?? 10 },
      uSunDir: { value: new THREE.Vector3(1, 0.4, 1).normalize() },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

const OCEAN_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const OCEAN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 l = normalize(uSunDir);
    vec3 v = normalize(cameraPosition - vWorldPos);

    float wave1 = sin(vLocalPos.x * 16.0 + uTime * 1.1) * cos(vLocalPos.z * 16.0 - uTime * 0.9);
    float wave2 = sin(vLocalPos.y * 22.0 - uTime * 1.4) * 0.5;
    float ripples = (wave1 + wave2) * 0.5 + 0.5;

    vec3 deepSea = vec3(0.02, 0.09, 0.19);
    vec3 shallowTeal = vec3(0.05, 0.21, 0.34);
    vec3 col = mix(deepSea, shallowTeal, ripples * 0.42);

    float ndotl = max(dot(n, l), 0.0);
    vec3 h = normalize(l + v);
    float spec = pow(max(dot(n, h), 0.0), 64.0) * 0.45;

    col = col * (0.28 + 0.82 * ndotl) + vec3(0.9, 0.94, 1.0) * spec;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createOceanMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(1, 0.4, 1).normalize() },
    },
    vertexShader: OCEAN_VERTEX,
    fragmentShader: OCEAN_FRAGMENT,
  });
}

const CLOUDS_VERTEX = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;
  void main() {
    vLocalPos = position;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelMatrix * vec4(position, 1.0);
  }
`;

const CLOUDS_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 p = normalize(vLocalPos) * 4.5 + vec3(uTime * 0.03, 0.0, uTime * 0.015);
    float c = 0.55 * noise3(p) + 0.3 * noise3(p * 2.2) + 0.15 * noise3(p * 4.5);
    float alpha = smoothstep(0.56, 0.78, c) * 0.24;
    float light = 0.4 + 0.6 * max(dot(normalize(vNormalWorld), normalize(uSunDir)), 0.0);
    gl_FragColor = vec4(vec3(0.92, 0.96, 1.0) * light, alpha);
  }
`;

export function createCloudsMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(1, 0.4, 1).normalize() },
    },
    vertexShader: CLOUDS_VERTEX,
    fragmentShader: CLOUDS_FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
}

export const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const ATMOSPHERE_FRAGMENT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    float fresnel = pow(1.0 - max(dot(vNormalWorld, vViewDir), 0.0), 3.6);
    vec3 doomGreen = vec3(0.18, 0.55, 0.34);
    vec3 skyBlue = vec3(0.28, 0.62, 0.92);
    vec3 col = mix(skyBlue, doomGreen, 0.45);
    gl_FragColor = vec4(col, fresnel * 0.52);
  }
`;
