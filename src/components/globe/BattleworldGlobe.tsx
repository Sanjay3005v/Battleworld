import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { REGIONS, useBattleworldStore } from '../../store/useBattleworldStore';
import { GLOBE_RADIUS, latLonToVector3 } from '../../utils/sphereGeometry';
import {
  ATMOSPHERE_FRAGMENT,
  ATMOSPHERE_VERTEX,
  createCloudsMaterial,
  createOceanMaterial,
} from '../../shaders/terrainShader';
import { DomainPatch } from './DomainPatch';
import { CastleDoom } from './CastleDoom';
import { TheShieldWall } from './TheShieldWall';
import { ThorCorpsPatrol } from './ThorCorpsPatrol';
import { DomainLandmarks } from './DomainLandmarks';

function BattleworldScene() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const sunMeshRef = useRef<THREE.Mesh>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const sunDirRef = useRef(new THREE.Vector3(1, 0.3, 1).normalize());

  const { camera } = useThree();

  const cameraTarget = useBattleworldStore((s) => s.cameraTarget);
  const setCameraTarget = useBattleworldStore((s) => s.setCameraTarget);
  const hoveredRegionId = useBattleworldStore((s) => s.hoveredRegionId);
  const selectedRegionId = useBattleworldStore((s) => s.selectedRegionId);
  const isSpinningRandom = useBattleworldStore((s) => s.isSpinningRandom);
  const introComplete = useBattleworldStore((s) => s.introComplete);

  const isFlyingRef = useRef(false);
  const desiredCamPosRef = useRef(new THREE.Vector3(0, 0.6, 7.2));

  useEffect(() => {
    if (!cameraTarget) return;
    const [lat, lon] = cameraTarget;
    const dir = latLonToVector3(lat, lon, 1).normalize();
    const dist = selectedRegionId ? 6.1 : 7.2;
    desiredCamPosRef.current.copy(dir.multiplyScalar(dist));
    isFlyingRef.current = true;
  }, [cameraTarget, selectedRegionId]);

  const oceanMat = useMemo(() => createOceanMaterial(), []);
  const cloudsMat = useMemo(() => createCloudsMaterial(), []);

  const atmosphereMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    []
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Slowly orbiting sun
    const sunAngle = t * 0.08;
    const sx = Math.cos(sunAngle) * 14;
    const sy = 4.5 * Math.sin(sunAngle * 0.5) + 2;
    const sz = Math.sin(sunAngle) * 14;
    sunDirRef.current.set(sx, sy, sz).normalize();

    oceanMat.uniforms.uTime.value = t;
    oceanMat.uniforms.uSunDir.value.copy(sunDirRef.current);
    cloudsMat.uniforms.uTime.value = t;
    cloudsMat.uniforms.uSunDir.value.copy(sunDirRef.current);

    if (sunMeshRef.current) {
      sunMeshRef.current.position.set(sx, sy, sz);
    }
    if (sunLightRef.current) {
      sunLightRef.current.position.set(sx, sy, sz);
    }

    // Smooth camera flight to clicked/searched region
    if (isFlyingRef.current) {
      camera.position.lerp(desiredCamPosRef.current, Math.min(1, delta * 4.5));
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
      if (camera.position.distanceTo(desiredCamPosRef.current) < 0.04) {
        isFlyingRef.current = false;
        setCameraTarget(null);
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#06070b']} />
      <ambientLight intensity={0.48} color="#cbd5e1" />
      <directionalLight ref={sunLightRef} intensity={1.9} color="#fff7ed" />
      <pointLight position={[0, 6, 0]} intensity={0.6} color="#2E8B57" />

      {/* Starfield Skybox */}
      <Stars radius={65} depth={45} count={3600} factor={3.8} saturation={0.2} fade speed={0.6} />

      {/* Orbiting Sun Orb */}
      <mesh ref={sunMeshRef} position={[14, 2, 0]}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshBasicMaterial color="#fde68a" toneMapped={false} />
      </mesh>

      {/* Animated Cosmic Ocean Sphere surrounding island & continental domains */}
      <mesh material={oceanMat}>
        <sphereGeometry args={[GLOBE_RADIUS + 0.004, 64, 64]} />
      </mesh>

      {/* Patchwork Domains & 3D Landmarks */}
      <group>
        {REGIONS.map((region) => (
          <DomainPatch key={region.id} region={region} sunDirRef={sunDirRef} />
        ))}
        <DomainLandmarks />
        <CastleDoom />
        <TheShieldWall />
        <ThorCorpsPatrol />
      </group>

      {/* Drifting Atmospheric Cloud Layer */}
      <mesh material={cloudsMat}>
        <sphereGeometry args={[GLOBE_RADIUS + 0.19, 48, 48]} />
      </mesh>

      {/* Fresnel Atmosphere Glow */}
      <mesh material={atmosphereMat}>
        <sphereGeometry args={[GLOBE_RADIUS * 1.09, 48, 48]} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minDistance={4.3}
        maxDistance={12.0}
        autoRotate={introComplete && !hoveredRegionId && !selectedRegionId}
        autoRotateSpeed={isSpinningRandom ? 18 : 0.45}
        onStart={() => {
          isFlyingRef.current = false;
        }}
      />

      <EffectComposer>
        <Bloom
          intensity={0.55}
          luminanceThreshold={0.78}
          luminanceSmoothing={0.25}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

export function BattleworldGlobe() {
  return (
    <div className="w-full h-full relative">
      <Canvas
        camera={{ position: [0, 0.8, 7.2], fov: 44 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <BattleworldScene />
      </Canvas>
    </div>
  );
}
