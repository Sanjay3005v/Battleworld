import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GLOBE_RADIUS } from '../../utils/sphereGeometry';

interface PatrolAgent {
  axis: THREE.Vector3;
  start: THREE.Vector3;
  speed: number;
  phase: number;
  altitude: number;
}

/**
 * Thor Corps Patrol: Instanced glowing lightning sprites flying along great-circle
 * patrol routes between Battleworld domains.
 */
export function ThorCorpsPatrol() {
  const count = 18;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const agents = useMemo<PatrolAgent[]>(() => {
    const list: PatrolAgent[] = [];
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random great-circle orbits
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 19341.123;
      const theta = (a - Math.floor(a)) * Math.PI * 2;
      const phi = Math.acos(2 * (b - Math.floor(b)) - 1);

      const start = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      ).normalize();

      const rand = new THREE.Vector3(Math.cos(i * 3.1), Math.sin(i * 1.7), Math.cos(i * 2.3)).normalize();
      const axis = new THREE.Vector3().crossVectors(start, rand).normalize();

      list.push({
        axis,
        start,
        speed: 0.22 + (i % 5) * 0.06,
        phase: i * 1.1,
        altitude: GLOBE_RADIUS + 0.14 + (i % 3) * 0.05,
      });
    }
    return list;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const ag = agents[i];
      const angle = t * ag.speed + ag.phase;
      pos.copy(ag.start).applyAxisAngle(ag.axis, angle).multiplyScalar(ag.altitude);
      dummy.position.copy(pos);
      dummy.rotation.set(t * 3 + i, t * 2, i);
      const pulse = 0.85 + 0.3 * Math.sin(t * 8 + i);
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[0.032, 0]} />
      <meshStandardMaterial
        color="#60a5fa"
        emissive="#38bdf8"
        emissiveIntensity={2.6}
        toneMapped={false}
      />
    </instancedMesh>
  );
}
