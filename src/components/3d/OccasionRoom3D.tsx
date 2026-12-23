import React, { Suspense, useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ProceduralGarmentModel } from './garmentMeshes';
import { detectWebGLSupport } from './webglSupport';
import type { FriendParticipant, OccasionVoteState } from '../../types';

function RoomEnv() {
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

interface OccasionRoom3DProps {
  participants: FriendParticipant[];
  occasionRoom: OccasionVoteState;
  selectedId: string;
  onSelect: (id: string) => void;
  isDark?: boolean;
}

export default function OccasionRoom3D({
  participants,
  occasionRoom,
  selectedId,
  onSelect,
  isDark = false,
}: OccasionRoom3DProps) {
  const { available, isSoftwareGl } = useMemo(() => detectWebGLSupport(), []);

  if (!available) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#EFECE6] dark:bg-[#1A1A18] p-6 text-center">
        <p className="text-sm text-[#5F5C56] dark:text-[#A9A59E]">
          3D Occasion Room preview requires WebGL. Use the colour controls below to coordinate and vote.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="occasion-room-3d"
      className="relative w-full h-full bg-[#EFECE6] dark:bg-[#171715]"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{ position: [0, 2.35, 8.2], fov: 36 }}
        gl={{ antialias: !isSoftwareGl, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.88;
        }}
      >
        <color attach="background" args={[isDark ? '#171715' : '#EFECE6']} />
        <fog attach="fog" args={[isDark ? '#171715' : '#EFECE6', 11, 24]} />
        <RoomEnv />

        <hemisphereLight args={['#E8EDF4', isDark ? '#2B2622' : '#8A8278', 0.65]} />
        <directionalLight
          position={[5, 8, 6]}
          intensity={1.3}
          color="#FFF0DA"
          castShadow={!isSoftwareGl}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[-6, 4, -4]} intensity={0.5} color="#CEDBF0" />

        {/* Architectural gallery floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <planeGeometry args={[26, 20]} />
          <meshStandardMaterial color={isDark ? '#21201D' : '#E3DDD2'} roughness={0.92} metalness={0} />
        </mesh>

        {/* Minimalist back gallery wall */}
        <mesh position={[0, 2.8, -3.4]} receiveShadow>
          <boxGeometry args={[18, 5.8, 0.25]} />
          <meshStandardMaterial color={isDark ? '#1C1B19' : '#ECE7DD'} roughness={0.95} metalness={0} />
        </mesh>

        {/* Semi-circular travertine pedestals + grounded friend outfit silhouettes */}
        <Suspense fallback={null}>
          {participants.map((p, idx) => {
            const angle = (idx - (participants.length - 1) / 2) * 0.44;
            const x = Math.sin(angle) * 4.55;
            const z = -Math.cos(angle) * 1.3 + 0.8;
            const choice = occasionRoom.choices[p.id];
            const colorHex = choice?.colorHex ?? p.defaultColorHex;
            const garmentType = choice?.garmentType ?? p.garmentType;
            const isSelected = p.id === selectedId;

            return (
              <group
                key={p.id}
                position={[x, 0, z]}
                rotation={[0, -angle * 0.65, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(p.id);
                }}
              >
                {/* Pedestal cylinder */}
                <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[0.68, 0.74, 0.44, 28]} />
                  <meshStandardMaterial
                    color={
                      isSelected
                        ? isDark
                          ? '#D94F62'
                          : '#8A1C2C'
                        : isDark
                          ? '#2F2E2A'
                          : '#D6CFC2'
                    }
                    roughness={0.85}
                    metalness={0.04}
                  />
                </mesh>

                {/* Brass collar ring around pedestal top */}
                <mesh position={[0, 0.445, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.68, 0.015, 10, 32]} />
                  <meshStandardMaterial color="#B89452" roughness={0.28} metalness={0.85} />
                </mesh>

                {/* Brass atelier stand rod grounding garment to pedestal */}
                <mesh position={[0, 0.92, 0]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.96, 12]} />
                  <meshStandardMaterial color="#B89452" roughness={0.28} metalness={0.85} />
                </mesh>

                {/* Grounded garment silhouette */}
                <group position={[0, 1.38, 0]}>
                  <ProceduralGarmentModel
                    type={garmentType}
                    colorHex={colorHex}
                    secondaryHex="#B89452"
                    roughness={0.76}
                    metalness={0.05}
                    scale={isSelected ? 0.84 : 0.76}
                  />
                </group>
              </group>
            );
          })}
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableDamping={!isSoftwareGl}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 2.15}
          minDistance={5.2}
          maxDistance={12}
          target={[0, 1.15, 0]}
        />
      </Canvas>
      <span className="pointer-events-none absolute top-3 left-3 text-[11px] text-[#5F5C56] dark:text-[#A9A59E]">
        Click a pedestal to coordinate · Drag to orbit room
      </span>
    </div>
  );
}
