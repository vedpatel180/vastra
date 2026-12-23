import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ProceduralGarmentModel } from './garmentMeshes';
import { detectWebGLSupport } from './webglSupport';

function StudioEnv() {
  const { gl, scene } = useThree();
  React.useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function FloatingCluster({
  pointerRef,
  reducedMotion,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const itemsRef = useRef<Array<THREE.Group | null>>([]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.getElapsedTime();
    if (groupRef.current) {
      const targetRotY = reducedMotion ? 0 : pointerRef.current.x * 0.35;
      const targetRotX = reducedMotion ? 0 : -pointerRef.current.y * 0.18;
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        4,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        targetRotX,
        4,
        delta
      );
    }
    if (!reducedMotion) {
      itemsRef.current.forEach((item, idx) => {
        if (!item) return;
        item.position.y =
          (idx === 0 ? 0.15 : idx === 1 ? -0.45 : idx === 2 ? 0.55 : -0.6) +
          Math.sin(elapsed * 0.9 + idx * 1.6) * 0.1;
        item.rotation.y += delta * (idx % 2 === 0 ? 0.16 : -0.14);
      });
    }
  });

  return (
    <group ref={groupRef}>
      {/* Centerpiece Banarasi Crimson Saree Drape */}
      <group
        ref={(el) => {
          itemsRef.current[0] = el;
        }}
        position={[-0.05, 0.12, 0.15]}
        rotation={[0.06, -0.28, 0.02]}
      >
        <ProceduralGarmentModel
          type="saree"
          colorHex="#8A1C2C"
          secondaryHex="#B89452"
          roughness={0.72}
          metalness={0.08}
          scale={0.96}
        />
      </group>

      {/* Left Tailored Charcoal Bandhgala */}
      <group
        ref={(el) => {
          itemsRef.current[1] = el;
        }}
        position={[-1.55, -0.35, -0.65]}
        rotation={[0.05, 0.42, -0.04]}
      >
        <ProceduralGarmentModel
          type="jacket"
          colorHex="#242321"
          secondaryHex="#B89452"
          roughness={0.82}
          metalness={0.04}
          scale={0.74}
        />
      </group>

      {/* Right Brushed Brass Cuff */}
      <group
        ref={(el) => {
          itemsRef.current[2] = el;
        }}
        position={[1.38, 0.52, -0.5]}
        rotation={[0.35, -0.45, 0.18]}
      >
        <ProceduralGarmentModel
          type="jewelry"
          colorHex="#B89452"
          secondaryHex="#EAE4D7"
          roughness={0.26}
          metalness={0.86}
          scale={0.56}
        />
      </group>

      {/* Right Lower Ivory Leather Bag */}
      <group
        ref={(el) => {
          itemsRef.current[3] = el;
        }}
        position={[1.28, -0.58, -0.7]}
        rotation={[-0.08, -0.3, 0.05]}
      >
        <ProceduralGarmentModel
          type="bag"
          colorHex="#E4DDD0"
          secondaryHex="#2C2B29"
          roughness={0.62}
          metalness={0.05}
          scale={0.54}
        />
      </group>
    </group>
  );
}

export default function Hero3DScene({
  pointerRef,
  reducedMotion,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const { available, isSoftwareGl } = useMemo(() => detectWebGLSupport(), []);

  if (!available) return null;

  return (
    <div
      data-testid="hero-3d-canvas"
      className="w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0, 0.15, 6.2], fov: 36 }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.9;
        }}
        frameloop={isSoftwareGl || reducedMotion ? 'demand' : 'always'}
      >
        <StudioEnv />
        <hemisphereLight args={['#E8EDF4', '#4A433C', 0.65]} />
        <directionalLight position={[4, 6, 5]} intensity={1.35} color="#FFF0DC" />
        <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#CFDCF0" />
        <Suspense fallback={null}>
          <FloatingCluster pointerRef={pointerRef} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  );
}
