import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Region } from '../../types/battleworld';
import {
  GLOBE_RADIUS,
  buildBorderLineGeometry,
  buildShieldBandGeometry,
  buildSphericalPatchGeometry,
} from '../../utils/sphereGeometry';
import { createTerrainMaterial } from '../../shaders/terrainShader';
import { useBattleworldStore } from '../../store/useBattleworldStore';
import { soundEngine } from '../../utils/soundEngine';

interface DomainPatchProps {
  region: Region;
  sunDirRef: React.MutableRefObject<THREE.Vector3>;
}

export function DomainPatch({ region, sunDirRef }: DomainPatchProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const liftRef = useRef(1.0);

  const selectedRegionId = useBattleworldStore((s) => s.selectedRegionId);
  const hoveredRegionId = useBattleworldStore((s) => s.hoveredRegionId);
  const selectRegion = useBattleworldStore((s) => s.selectRegion);
  const setHoveredRegion = useBattleworldStore((s) => s.setHoveredRegion);

  const isSelected = selectedRegionId === region.id;
  const isHovered = hoveredRegionId === region.id;

  const { geometry, borderGeo, material } = useMemo(() => {
    const geo =
      region.id === 'the-shield'
        ? buildShieldBandGeometry(-37, -32, GLOBE_RADIUS + 0.02, 96)
        : buildSphericalPatchGeometry(region.polygon, region.terrainType, region.id, GLOBE_RADIUS, 7);
    const bGeo =
      region.id === 'the-shield'
        ? null
        : buildBorderLineGeometry(region.polygon, region.terrainType, region.id, GLOBE_RADIUS);
    const mat = createTerrainMaterial(region.color, region.terrainType);
    return { geometry: geo, borderGeo: bGeo, material: mat };
  }, [region]);

  // Tooltip anchor at centroid
  const tooltipPos = useMemo(() => {
    if (region.id === 'the-shield') {
      const phi = (-34.5 * Math.PI) / 180;
      return new THREE.Vector3(
        Math.cos(phi) * (GLOBE_RADIUS + 0.35),
        Math.sin(phi) * (GLOBE_RADIUS + 0.35),
        0
      );
    }
    const avg = new THREE.Vector3();
    for (const [lat, lon] of region.polygon) {
      const phi = (lat * Math.PI) / 180;
      const lam = (lon * Math.PI) / 180;
      avg.x += Math.cos(phi) * Math.cos(lam);
      avg.y += Math.sin(phi);
      avg.z += Math.cos(phi) * Math.sin(lam);
    }
    return avg.normalize().multiplyScalar(GLOBE_RADIUS + 0.3);
  }, [region]);

  useFrame(({ clock }, delta) => {
    material.uniforms.uTime.value = clock.getElapsedTime();
    material.uniforms.uSunDir.value.copy(sunDirRef.current);

    const targetHover = isHovered ? 1 : 0;
    const targetSelect = isSelected ? 1 : 0;
    material.uniforms.uHover.value = THREE.MathUtils.lerp(
      material.uniforms.uHover.value,
      targetHover,
      Math.min(1, delta * 10)
    );
    material.uniforms.uSelected.value = THREE.MathUtils.lerp(
      material.uniforms.uSelected.value,
      targetSelect,
      Math.min(1, delta * 10)
    );

    const targetLift = isSelected ? 1.022 : isHovered ? 1.014 : 1.0;
    liftRef.current = THREE.MathUtils.lerp(liftRef.current, targetLift, Math.min(1, delta * 10));
    if (groupRef.current) {
      groupRef.current.scale.setScalar(liftRef.current);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredRegion(region.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          if (useBattleworldStore.getState().hoveredRegionId === region.id) {
            setHoveredRegion(null);
          }
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          soundEngine.playThunder();
          selectRegion(region.id, true);
        }}
      />

      {borderGeo && (
        <lineLoop geometry={borderGeo}>
          <lineBasicMaterial
            color={isSelected ? '#FACC15' : isHovered ? '#FFFFFF' : '#947431'}
            transparent
            opacity={isSelected ? 0.98 : isHovered ? 0.92 : 0.45}
          />
        </lineLoop>
      )}

      {isHovered && (
        <Html position={tooltipPos} center style={{ pointerEvents: 'none' }}>
          <div className="px-2.5 py-1 rounded bg-[#06070b]/95 border-2 border-[#D4AF37] shadow-[3px_3px_0px_#000] whitespace-nowrap">
            <div className="font-comic text-sm tracking-wider text-[#D4AF37] leading-none">
              {region.name}
            </div>
            <div className="text-[10px] text-slate-300 mt-0.5">
              Baron: {region.ruler}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
