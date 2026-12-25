import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { REGIONS, getRegionCentroidLatLon } from '../../store/useBattleworldStore';
import { GLOBE_RADIUS, latLonToVector3 } from '../../utils/sphereGeometry';

const CITY_IDS = new Set([
  'manhattan',
  'technopolis',
  'killville',
  'mondo-city',
  'yinsen-city',
  'timely',
  'utopolis',
  'spider-island',
]);

const TOWER_IDS = new Set(['higher-avalon', 'bar-sinister', 'kun-lun', 'monarchy-of-m', 'hydra-empire']);

/**
 * Renders instanced 3D landmarks across Battleworld's domains:
 * - Skyscraper clusters on urban/cyber domains
 * - Golden sandstone pyramids on Egyptia
 * - Volcanic cones on Limbo
 * - Floating crystals on Weirdworld
 * - Mystic/gothic spires on Avalon, Bar Sinister, K'un-Lun, etc.
 */
export function DomainLandmarks() {
  const skyscrapersRef = useRef<THREE.InstancedMesh>(null);
  const pyramidsRef = useRef<THREE.InstancedMesh>(null);
  const volcanoesRef = useRef<THREE.InstancedMesh>(null);
  const crystalsRef = useRef<THREE.InstancedMesh>(null);
  const spiresRef = useRef<THREE.InstancedMesh>(null);

  const { cityMatrices, pyramidMatrices, volcanoMatrices, crystalMatrices, spireMatrices } =
    useMemo(() => {
      const up = new THREE.Vector3(0, 1, 0);
      const dummy = new THREE.Object3D();

      const cities: THREE.Matrix4[] = [];
      const pyramids: THREE.Matrix4[] = [];
      const volcanoes: THREE.Matrix4[] = [];
      const crystals: THREE.Matrix4[] = [];
      const spires: THREE.Matrix4[] = [];

      const placeCluster = (
        lat: number,
        lon: number,
        count: number,
        spreadDeg: number,
        baseR: number,
        minH: number,
        maxH: number,
        wScale: number,
        target: THREE.Matrix4[]
      ) => {
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + lat;
          const dist = (0.25 + ((i * 37) % 10) / 13) * spreadDeg;
          const pLat = lat + Math.sin(angle) * dist;
          const pLon = lon + Math.cos(angle) * dist;
          const pos = latLonToVector3(pLat, pLon, baseR);
          const normal = pos.clone().normalize();
          const h = minH + (((i * 53 + Math.round(lat)) % 10) / 10) * (maxH - minH);

          dummy.position.copy(pos).addScaledVector(normal, h * 0.5);
          dummy.quaternion.setFromUnitVectors(up, normal);
          dummy.scale.set(wScale, h, wScale);
          dummy.updateMatrix();
          target.push(dummy.matrix.clone());
        }
      };

      for (const region of REGIONS) {
        const [cLat, cLon] = getRegionCentroidLatLon(region);
        if (CITY_IDS.has(region.id)) {
          placeCluster(cLat, cLon, 7, 5.0, GLOBE_RADIUS + 0.032, 0.045, 0.125, 0.02, cities);
        } else if (region.id === 'egyptia') {
          placeCluster(cLat, cLon, 4, 5.5, GLOBE_RADIUS + 0.032, 0.07, 0.14, 0.065, pyramids);
        } else if (region.id === 'weirdworld') {
          placeCluster(cLat, cLon, 5, 6.0, GLOBE_RADIUS + 0.1, 0.06, 0.11, 0.035, crystals);
        } else if (TOWER_IDS.has(region.id)) {
          placeCluster(cLat, cLon, 4, 5.0, GLOBE_RADIUS + 0.04, 0.06, 0.12, 0.03, spires);
        } else if (region.id === 'limbo') {
          placeCluster(cLat, cLon, 3, 5.0, GLOBE_RADIUS + 0.04, 0.08, 0.14, 0.065, volcanoes);
        }
      }

      return {
        cityMatrices: cities,
        pyramidMatrices: pyramids,
        volcanoMatrices: volcanoes,
        crystalMatrices: crystals,
        spireMatrices: spires,
      };
    }, []);

  useLayoutEffect(() => {
    const apply = (ref: React.RefObject<THREE.InstancedMesh | null>, list: THREE.Matrix4[]) => {
      if (!ref.current) return;
      list.forEach((m, i) => ref.current!.setMatrixAt(i, m));
      ref.current.instanceMatrix.needsUpdate = true;
    };
    apply(skyscrapersRef, cityMatrices);
    apply(pyramidsRef, pyramidMatrices);
    apply(volcanoesRef, volcanoMatrices);
    apply(crystalsRef, crystalMatrices);
    apply(spiresRef, spireMatrices);
  }, [cityMatrices, pyramidMatrices, volcanoMatrices, crystalMatrices, spireMatrices]);

  return (
    <group>
      {/* Urban Skyscrapers */}
      <instancedMesh ref={skyscrapersRef} args={[undefined, undefined, cityMatrices.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#1e293b"
          emissive="#fbbf24"
          emissiveIntensity={0.28}
          metalness={0.8}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Egyptia Sandstone Pyramids */}
      <instancedMesh ref={pyramidsRef} args={[undefined, undefined, pyramidMatrices.length]}>
        <coneGeometry args={[0.7, 1, 4]} />
        <meshStandardMaterial color="#d4a34c" metalness={0.15} roughness={0.75} />
      </instancedMesh>

      {/* Limbo Volcanic Cones */}
      <instancedMesh ref={volcanoesRef} args={[undefined, undefined, volcanoMatrices.length]}>
        <coneGeometry args={[0.75, 1, 7]} />
        <meshStandardMaterial
          color="#271714"
          emissive="#ea580c"
          emissiveIntensity={0.45}
          roughness={0.85}
        />
      </instancedMesh>

      {/* Weirdworld Floating Crystals */}
      <instancedMesh ref={crystalsRef} args={[undefined, undefined, crystalMatrices.length]}>
        <octahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial
          color="#ec4899"
          emissive="#db2777"
          emissiveIntensity={0.85}
        />
      </instancedMesh>

      {/* Gothic & Mystic Spires */}
      <instancedMesh ref={spiresRef} args={[undefined, undefined, spireMatrices.length]}>
        <coneGeometry args={[0.5, 1, 6]} />
        <meshStandardMaterial
          color="#334155"
          emissive="#9333ea"
          emissiveIntensity={0.25}
          metalness={0.6}
          roughness={0.4}
        />
      </instancedMesh>
    </group>
  );
}
