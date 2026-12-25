import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GLOBE_RADIUS, latLonToVector3 } from '../../utils/sphereGeometry';

/**
 * Castle Doom & Doomstadt capital spire placed at the center of Doomstadt (4°N, 0°E).
 * Uses instanced obelisks for the surrounding citadel ring to keep draw calls low.
 */
export function CastleDoom() {
  const beaconRef = useRef<THREE.Mesh>(null);
  const obelisksRef = useRef<THREE.InstancedMesh>(null);

  const { position, quaternion } = useMemo(() => {
    const pos = latLonToVector3(4, 0, GLOBE_RADIUS);
    const up = new THREE.Vector3(0, 1, 0);
    const normal = pos.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(up, normal);
    return { position: pos, quaternion: quat };
  }, []);

  useLayoutEffect(() => {
    if (!obelisksRef.current) return;
    const dummy = new THREE.Object3D();
    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = 0.22;
      dummy.position.set(Math.cos(angle) * r, 0.06, Math.sin(angle) * r);
      dummy.rotation.set(0, -angle, 0);
      dummy.scale.set(1, 0.85 + (i % 2) * 0.35, 1);
      dummy.updateMatrix();
      obelisksRef.current.setMatrixAt(i, dummy.matrix);
    }
    obelisksRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    if (beaconRef.current) {
      const s = 1 + 0.18 * Math.sin(clock.getElapsedTime() * 3.2);
      beaconRef.current.scale.setScalar(s);
    }
  });

  return (
    <group position={position} quaternion={quaternion}>
      {/* Citadel Base */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.16, 0.24, 0.09, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Main Spire */}
      <mesh position={[0, 0.22, 0]}>
        <coneGeometry args={[0.075, 0.36, 6]} />
        <meshStandardMaterial
          color="#2E8B57"
          emissive="#2E8B57"
          emissiveIntensity={0.85}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>

      {/* Golden Crown Ring */}
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.11, 0.015, 8, 24]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive="#D4AF37"
          emissiveIntensity={0.7}
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>

      {/* Pulsing Emerald Beacon at Spire Tip */}
      <mesh ref={beaconRef} position={[0, 0.42, 0]}>
        <octahedronGeometry args={[0.045, 0]} />
        <meshStandardMaterial
          color="#6ee7b7"
          emissive="#10b981"
          emissiveIntensity={2.5}
          toneMapped={false}
        />
      </mesh>

      {/* Instanced Surrounding Obelisks */}
      <instancedMesh ref={obelisksRef} args={[undefined, undefined, 8]}>
        <boxGeometry args={[0.03, 0.12, 0.03]} />
        <meshStandardMaterial
          color="#334155"
          emissive="#2E8B57"
          emissiveIntensity={0.35}
          metalness={0.8}
          roughness={0.25}
        />
      </instancedMesh>
    </group>
  );
}
