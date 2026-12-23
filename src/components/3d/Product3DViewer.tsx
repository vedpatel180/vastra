import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ProceduralGarmentModel } from './garmentMeshes';
import { detectWebGLSupport } from './webglSupport';
import { GarmentArt } from '../GarmentArt';
import type { GarmentType, WeavePattern } from '../../types';

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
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

type FinishMode = 'matte' | 'silk' | 'zari';

interface Product3DViewerProps {
  garmentType: GarmentType;
  colorHex: string;
  secondaryHex: string;
  weavePattern: WeavePattern;
  productName: string;
  isDark?: boolean;
}

export default function Product3DViewer({
  garmentType,
  colorHex,
  secondaryHex,
  weavePattern,
  productName,
  isDark = false,
}: Product3DViewerProps) {
  const { available, isSoftwareGl } = useMemo(() => detectWebGLSupport(), []);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [finish, setFinish] = useState<FinishMode>('silk');

  const matConfig =
    finish === 'matte'
      ? { roughness: 0.9, metalness: 0.02 }
      : finish === 'zari'
        ? { roughness: 0.36, metalness: 0.38 }
        : { roughness: 0.62, metalness: 0.1 };

  const handleReset = () => {
    controlsRef.current?.reset();
  };

  if (!available || contextLost) {
    return (
      <div className="relative w-full h-full flex flex-col">
        <GarmentArt
          type={garmentType}
          colorHex={colorHex}
          secondaryHex={secondaryHex}
          weavePattern={weavePattern}
          className="w-full h-full flex-1"
          label={`${productName} preview`}
        />
        <p className="py-2 text-center text-xs text-[#5F5C56] dark:text-[#A9A59E]">
          3D preview unavailable on this device — showing studio study.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="product-3d-viewer"
      className="relative w-full h-full bg-[#EFEDE8] dark:bg-[#1B1B19]"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{ position: [0.3, 0.4, 3.8], fov: 36 }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.88;
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          gl.domElement.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <color attach="background" args={[isDark ? '#1B1B19' : '#EFEDE8']} />
        <StudioEnvironment />
        <hemisphereLight args={['#E8EDF4', isDark ? '#2B2825' : '#8A8278', 0.65]} />
        <directionalLight
          position={[3.5, 5, 4]}
          intensity={1.35}
          color="#FFF0DC"
          castShadow={!isSoftwareGl}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[-4, 2, -3]} intensity={0.55} color="#CEDBF0" />

        <Suspense fallback={null}>
          <ProceduralGarmentModel
            type={garmentType}
            colorHex={colorHex}
            secondaryHex={secondaryHex}
            roughness={matConfig.roughness}
            metalness={matConfig.metalness}
            scale={1.08}
          />
          {/* Subtle grounded contact shadow plinth */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.16, 0]} receiveShadow>
            <circleGeometry args={[1.25, 40]} />
            <meshStandardMaterial
              color={isDark ? '#0D0D0C' : '#DDD8CE'}
              roughness={0.95}
              metalness={0}
            />
          </mesh>
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          enableDamping={!isSoftwareGl}
          dampingFactor={0.08}
          minDistance={2.2}
          maxDistance={6}
          autoRotate={false}
        />
      </Canvas>

      {/* Bottom centered compact dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#F7F6F3]/95 dark:bg-[#121211]/95 border border-[#1A1918]/12 dark:border-[#F3F2EE]/15 px-2 py-1.5">
        {(['matte', 'silk', 'zari'] as FinishMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setFinish(mode)}
            className={`px-2.5 py-1 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
              finish === mode
                ? 'bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211]'
                : 'text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE]'
            }`}
          >
            {mode}
          </button>
        ))}
        <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#1A1918]/15 dark:bg-[#F3F2EE]/15" />
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset 3D camera angle"
          className="p-1 text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      <span className="pointer-events-none absolute top-3 left-3 text-[11px] text-[#5F5C56] dark:text-[#A9A59E]">
        Drag to rotate 360° · Scroll to zoom
      </span>
    </div>
  );
}
