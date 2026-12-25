import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLOBE_RADIUS, buildShieldWallGeometry, latLonToVector3 } from '../../utils/sphereGeometry';

/**
 * Renders The Shield: an extruded 360-degree barrier wall at -34.5° latitude
 * plus instanced watchtowers guarding the southern quarantine zone.
 */
export function TheShieldWall() {
  const towersRef = useRef<THREE.InstancedMesh>(null);
  const wallGeo = useMemo(() => buildShieldWallGeometry(-34.5, GLOBE_RADIUS, 0.13, 0.85, 120), []);

  const towerCount = 36;

  useLayoutEffect(() => {
    if (!towersRef.current) return;
    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < towerCount; i++) {
      const lon = -180 + (i / towerCount) * 360;
      const pos = latLonToVector3(-34.5, lon, GLOBE_RADIUS + 0.09);
      const normal = pos.clone().normalize();
      dummy.position.copy(pos);
      dummy.quaternion.setFromUnitVectors(up, normal);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      towersRef.current.setMatrixAt(i, dummy.matrix);
    }
    towersRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <mesh geometry={wallGeo}>
        <meshStandardMaterial
          color="#64748b"
          emissive="#1e293b"
          emissiveIntensity={0.35}
          metalness={0.55}
          roughness={0.45}
        />
      </mesh>

      <instancedMesh ref={towersRef} args={[undefined, undefined, towerCount]}>
        <cylinderGeometry args={[0.025, 0.036, 0.18, 6]} />
        <meshStandardMaterial
          color="#94a3b8"
          emissive="#D4AF37"
          emissiveIntensity={0.28}
          metalness={0.7}
          roughness={0.3}
        />
      </instancedMesh>
    </group>
  );
}
