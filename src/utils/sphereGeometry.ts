import * as THREE from 'three';
import type { TerrainType } from '../types/battleworld';

export const GLOBE_RADIUS = 3.0;

/**
 * Converts geographic [lat, lon] in degrees to a 3D point on a sphere of given radius.
 */
export function latLonToVector3(lat: number, lon: number, radius = GLOBE_RADIUS): THREE.Vector3 {
  const phi = (lat * Math.PI) / 180;
  const lam = (lon * Math.PI) / 180;
  return new THREE.Vector3(
    radius * Math.cos(phi) * Math.cos(lam),
    radius * Math.sin(phi),
    radius * Math.cos(phi) * Math.sin(lam)
  );
}

/** Deterministic 3D value noise for procedural terrain elevation */
function hash3(x: number, y: number, z: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number): number {
  return (
    0.55 * noise3(x, y, z) +
    0.3 * noise3(x * 2.1, y * 2.1, z * 2.1) +
    0.15 * noise3(x * 4.3, y * 4.3, z * 4.3)
  );
}

/**
 * Returns radial height offset for a unit sphere point based on terrainType.
 */
function getTerrainElevation(unitP: THREE.Vector3, terrainType: TerrainType, edgeFactor: number): number {
  const n = fbm3(unitP.x * 5.2, unitP.y * 5.2, unitP.z * 5.2);
  let baseLift = 0.028;
  let relief = 0;

  switch (terrainType) {
    case 'citadel':
      baseLift = 0.042;
      relief = n * 0.025;
      break;
    case 'mystic':
    case 'medieval':
    case 'western':
      baseLift = 0.032;
      relief = Math.pow(n, 1.4) * 0.11;
      break;
    case 'inferno':
    case 'gamma':
      baseLift = 0.03;
      relief = Math.pow(n, 1.3) * 0.095;
      break;
    case 'deadlands':
    case 'industrial':
      baseLift = 0.022;
      relief = (n - 0.35) * 0.055;
      break;
    case 'desert':
      baseLift = 0.026;
      relief = Math.sin(unitP.x * 18 + n * 5) * 0.02 + n * 0.03;
      break;
    case 'oceanic':
    case 'web':
    case 'weird':
      baseLift = 0.024;
      relief = n * 0.045;
      break;
    default:
      baseLift = 0.028;
      relief = n * 0.035;
  }

  // Taper slightly near stitched borders so tectonic seams look crisp
  return baseLift + relief * (0.35 + 0.65 * edgeFactor);
}

const ISLAND_DOMAINS = new Set(['arcadia', 'spider-island', 'weirdworld']);

/**
 * Builds a smooth, curved, 3D-displaced spherical patch BufferGeometry from a [lat, lon] polygon.
 * Also includes an extruded cliff skirt around the perimeter so raised tectonic plates sit solidly on the ocean.
 */
export function buildSphericalPatchGeometry(
  polygon: [number, number][],
  terrainType: TerrainType,
  regionId: string,
  radius = GLOBE_RADIUS,
  subdivisions = 7
): THREE.BufferGeometry {
  const rawVerts = polygon.map(([lat, lon]) => latLonToVector3(lat, lon, 1).normalize());

  // Spherical centroid
  const centerUnit = new THREE.Vector3();
  for (const v of rawVerts) centerUnit.add(v);
  centerUnit.normalize();

  // Island domains pull their shoreline inward so dark cosmic oceans surround them
  const shorelinePull = ISLAND_DOMAINS.has(regionId) ? 0.78 : 0.965;
  const vertsUnit = rawVerts.map((v) =>
    new THREE.Vector3().lerpVectors(centerUnit, v, shorelinePull).normalize()
  );

  // Tangent basis around centroid for consistent UV projection
  const up = Math.abs(centerUnit.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const tangentU = new THREE.Vector3().crossVectors(up, centerUnit).normalize();
  const tangentV = new THREE.Vector3().crossVectors(centerUnit, tangentU).normalize();

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const heights: number[] = [];
  const indices: number[] = [];

  let vertexOffset = 0;
  const p = new THREE.Vector3();

  for (let i = 0; i < vertsUnit.length; i++) {
    const vA = vertsUnit[i];
    const vB = vertsUnit[(i + 1) % vertsUnit.length];

    const rowOffsets: number[][] = [];
    for (let r = 0; r <= subdivisions; r++) {
      const row: number[] = [];
      for (let c = 0; c <= subdivisions - r; c++) {
        const wA = r / subdivisions;
        const wB = c / subdivisions;
        const wC = 1 - wA - wB;

        p.set(
          centerUnit.x * wC + vA.x * wA + vB.x * wB,
          centerUnit.y * wC + vA.y * wA + vB.y * wB,
          centerUnit.z * wC + vA.z * wA + vB.z * wB
        ).normalize();

        const edgeFactor = wC; // 1 at center, 0 at perimeter
        const elev = getTerrainElevation(p, terrainType, edgeFactor);
        const rLocal = radius + elev;

        positions.push(p.x * rLocal, p.y * rLocal, p.z * rLocal);
        normals.push(p.x, p.y, p.z);
        heights.push(elev);

        const u = 0.5 + p.dot(tangentU) * 1.6;
        const v = 0.5 + p.dot(tangentV) * 1.6;
        uvs.push(u, v);

        row.push(vertexOffset++);
      }
      rowOffsets.push(row);
    }

    for (let r = 0; r < subdivisions; r++) {
      for (let c = 0; c < subdivisions - r; c++) {
        const a = rowOffsets[r][c];
        const b = rowOffsets[r + 1][c];
        const d = rowOffsets[r][c + 1];
        indices.push(a, b, d);

        if (c < subdivisions - r - 1) {
          const e = rowOffsets[r + 1][c + 1];
          indices.push(b, e, d);
        }
      }
    }
  }

  // Extrude cliff skirt around perimeter down to radius - 0.02 so plates never float
  for (let i = 0; i < vertsUnit.length; i++) {
    const vA = vertsUnit[i];
    const vB = vertsUnit[(i + 1) % vertsUnit.length];
    const elevA = getTerrainElevation(vA, terrainType, 0);
    const elevB = getTerrainElevation(vB, terrainType, 0);

    const topA = vA.clone().multiplyScalar(radius + elevA);
    const topB = vB.clone().multiplyScalar(radius + elevB);
    const botA = vA.clone().multiplyScalar(radius - 0.02);
    const botB = vB.clone().multiplyScalar(radius - 0.02);

    const e1 = new THREE.Vector3().subVectors(topB, topA);
    const e2 = new THREE.Vector3().subVectors(botA, topA);
    const skirtN = new THREE.Vector3().crossVectors(e1, e2).normalize();

    const base = vertexOffset;
    positions.push(
      topA.x, topA.y, topA.z,
      topB.x, topB.y, topB.z,
      botA.x, botA.y, botA.z,
      botB.x, botB.y, botB.z
    );
    for (let k = 0; k < 4; k++) {
      normals.push(skirtN.x, skirtN.y, skirtN.z);
      uvs.push(0.5, 0.5);
      heights.push(0.0);
    }
    indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    vertexOffset += 4;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('aHeight', new THREE.Float32BufferAttribute(heights, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a 360-degree spherical latitude band for The Shield domain.
 */
export function buildShieldBandGeometry(
  latMin = -37,
  latMax = -32,
  radius = GLOBE_RADIUS + 0.02,
  lonSegments = 96
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const heights: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lonSegments; i++) {
    const lon = -180 + (i / lonSegments) * 360;
    const pTop = latLonToVector3(latMax, lon, radius);
    const pBot = latLonToVector3(latMin, lon, radius);
    const nTop = pTop.clone().normalize();
    const nBot = pBot.clone().normalize();

    positions.push(pTop.x, pTop.y, pTop.z, pBot.x, pBot.y, pBot.z);
    normals.push(nTop.x, nTop.y, nTop.z, nBot.x, nBot.y, nBot.z);
    uvs.push(i / lonSegments, 1, i / lonSegments, 0);
    heights.push(0.03, 0.03);
  }

  for (let i = 0; i < lonSegments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aHeight', new THREE.Float32BufferAttribute(heights, 1));
  geo.setIndex(indices);
  return geo;
}

/**
 * Builds the raised extruded 3D wall mesh for The Shield along lat = -34.5°.
 */
export function buildShieldWallGeometry(
  lat = -34.5,
  baseRadius = GLOBE_RADIUS + 0.02,
  wallHeight = 0.16,
  halfWidthDeg = 0.95,
  lonSegments = 120
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const latA = lat + halfWidthDeg;
  const latB = lat - halfWidthDeg;

  let vIdx = 0;
  for (let i = 0; i < lonSegments; i++) {
    const lon0 = -180 + (i / lonSegments) * 360;
    const lon1 = -180 + ((i + 1) / lonSegments) * 360;

    const crenel = i % 3 === 0 ? wallHeight * 1.22 : wallHeight;
    const topR = baseRadius + crenel;

    const bA0 = latLonToVector3(latA, lon0, baseRadius);
    const bA1 = latLonToVector3(latA, lon1, baseRadius);
    const tA0 = latLonToVector3(latA, lon0, topR);
    const tA1 = latLonToVector3(latA, lon1, topR);

    const bB0 = latLonToVector3(latB, lon0, baseRadius);
    const bB1 = latLonToVector3(latB, lon1, baseRadius);
    const tB0 = latLonToVector3(latB, lon0, topR);
    const tB1 = latLonToVector3(latB, lon1, topR);

    const pushQuad = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3) => {
      const e1 = new THREE.Vector3().subVectors(p1, p0);
      const e2 = new THREE.Vector3().subVectors(p2, p0);
      const n = new THREE.Vector3().crossVectors(e1, e2).normalize();
      positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z);
      for (let k = 0; k < 4; k++) normals.push(n.x, n.y, n.z);
      indices.push(vIdx, vIdx + 1, vIdx + 2, vIdx + 1, vIdx + 3, vIdx + 2);
      vIdx += 4;
    };

    pushQuad(bA0, bA1, tA0, tA1);
    pushQuad(bB1, bB0, tB1, tB0);
    pushQuad(tA0, tA1, tB0, tB1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Builds a border LineLoop geometry tracing the raised shoreline/seam of each domain.
 */
export function buildBorderLineGeometry(
  polygon: [number, number][],
  terrainType: TerrainType,
  regionId: string,
  radius = GLOBE_RADIUS
): THREE.BufferGeometry {
  const rawVerts = polygon.map(([lat, lon]) => latLonToVector3(lat, lon, 1).normalize());
  const centerUnit = new THREE.Vector3();
  for (const v of rawVerts) centerUnit.add(v);
  centerUnit.normalize();

  const shorelinePull = ISLAND_DOMAINS.has(regionId) ? 0.78 : 0.965;
  const vertsUnit = rawVerts.map((v) =>
    new THREE.Vector3().lerpVectors(centerUnit, v, shorelinePull).normalize()
  );

  const pts: number[] = [];
  for (let i = 0; i < vertsUnit.length; i++) {
    const vA = vertsUnit[i];
    const vB = vertsUnit[(i + 1) % vertsUnit.length];
    for (let s = 0; s < 3; s++) {
      const t = s / 3;
      const p = new THREE.Vector3().lerpVectors(vA, vB, t).normalize();
      const elev = getTerrainElevation(p, terrainType, 0);
      p.multiplyScalar(radius + elev + 0.008);
      pts.push(p.x, p.y, p.z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}
