import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { GarmentType } from '../../types';

/**
 * Generates a subtle tileable fabric weave grayscale bumpMap procedurally via CanvasTexture.
 */
export function useFabricBumpTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 4) {
        for (let x = 0; x < size; x += 4) {
          const alt = ((x + y) / 4) % 2 === 0;
          ctx.fillStyle = alt ? '#969696' : '#6c6c6c';
          ctx.fillRect(x, y, 3, 2);
          ctx.fillStyle = alt ? '#707070' : '#9c9c9c';
          ctx.fillRect(x, y + 2, 2, 2);
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 4);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

export interface GarmentModelProps {
  type: GarmentType;
  colorHex: string;
  secondaryHex?: string;
  roughness?: number;
  metalness?: number;
  scale?: number;
}

/**
 * Composite 4–9 part procedural 3D garment models built from bevelled extrusions,
 * lathes, cylinders, and tori so no garment ever looks like a single default primitive.
 */
export function ProceduralGarmentModel({
  type,
  colorHex,
  secondaryHex = '#C8A464',
  roughness = 0.78,
  metalness = 0.04,
  scale = 1,
}: GarmentModelProps) {
  const bumpMap = useFabricBumpTexture();

  const fabricMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness,
        metalness,
        bumpMap,
        bumpScale: 0.012,
      }),
    [colorHex, roughness, metalness, bumpMap]
  );

  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: secondaryHex,
        roughness: 0.36,
        metalness: 0.68,
      }),
    [secondaryHex]
  );

  const darkTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#25211F',
        roughness: 0.65,
        metalness: 0.06,
      }),
    []
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#B89452',
        roughness: 0.28,
        metalness: 0.86,
      }),
    []
  );

  const kurtaBody = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.44, 0.92);
    shape.lineTo(-0.16, 0.98);
    shape.quadraticCurveTo(0, 0.86, 0.16, 0.98);
    shape.lineTo(0.44, 0.92);
    shape.lineTo(0.4, 0.28);
    shape.lineTo(0.46, -0.88);
    shape.lineTo(-0.46, -0.88);
    shape.lineTo(-0.4, 0.28);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
  }, []);

  const dressSkirt = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.22, 0.88),
      new THREE.Vector2(0.29, 0.44),
      new THREE.Vector2(0.2, 0.14),
      new THREE.Vector2(0.38, -0.25),
      new THREE.Vector2(0.54, -0.82),
      new THREE.Vector2(0.58, -0.94),
      new THREE.Vector2(0.02, -0.94),
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  const sareeRibbon = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.16, -0.82);
    s.lineTo(0.16, -0.82);
    s.lineTo(0.24, 0.86);
    s.lineTo(-0.24, 0.86);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
  }, []);

  return (
    <group scale={scale}>
      {type === 'kurta' && (
        <group position={[0, 0.05, 0]}>
          <mesh geometry={kurtaBody} material={fabricMat} position={[0, 0, -0.1]} castShadow receiveShadow />
          {/* Shoulder caps & natural attached sleeves */}
          <mesh material={fabricMat} position={[-0.46, 0.78, 0]} castShadow>
            <sphereGeometry args={[0.145, 16, 14]} />
          </mesh>
          <mesh material={fabricMat} position={[0.46, 0.78, 0]} castShadow>
            <sphereGeometry args={[0.145, 16, 14]} />
          </mesh>
          <mesh material={fabricMat} position={[-0.56, 0.42, 0]} rotation={[0, 0, 0.22]} castShadow>
            <cylinderGeometry args={[0.125, 0.095, 0.78, 18]} />
          </mesh>
          <mesh material={fabricMat} position={[0.56, 0.42, 0]} rotation={[0, 0, -0.22]} castShadow>
            <cylinderGeometry args={[0.125, 0.095, 0.78, 18]} />
          </mesh>
          {/* Mandarin collar ring */}
          <mesh material={trimMat} position={[0, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.165, 0.028, 12, 24]} />
          </mesh>
          {/* Center placket & brass buttons */}
          <mesh material={trimMat} position={[0, 0.56, 0.145]}>
            <boxGeometry args={[0.045, 0.62, 0.02]} />
          </mesh>
          {[0.76, 0.62, 0.48, 0.34].map((y) => (
            <mesh key={y} material={brassMat} position={[0, y, 0.165]}>
              <sphereGeometry args={[0.019, 10, 10]} />
            </mesh>
          ))}
          {/* Bottom hem border */}
          <mesh material={trimMat} position={[0, -0.86, 0]}>
            <boxGeometry args={[0.96, 0.06, 0.28]} />
          </mesh>
        </group>
      )}

      {type === 'jacket' && (
        <group position={[0, 0.08, 0]}>
          {/* Left & Right front panels */}
          <mesh material={fabricMat} position={[-0.22, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 1.32, 0.3]} />
          </mesh>
          <mesh material={fabricMat} position={[0.22, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 1.32, 0.3]} />
          </mesh>
          {/* Inner shirt/backing */}
          <mesh material={darkTrimMat} position={[0, 0.12, -0.02]}>
            <boxGeometry args={[0.42, 1.18, 0.26]} />
          </mesh>
          {/* Shoulders with smooth caps */}
          <mesh material={fabricMat} position={[0, 0.68, 0]} castShadow>
            <boxGeometry args={[0.92, 0.16, 0.32]} />
          </mesh>
          <mesh material={fabricMat} position={[-0.48, 0.62, 0]} castShadow>
            <sphereGeometry args={[0.145, 16, 14]} />
          </mesh>
          <mesh material={fabricMat} position={[0.48, 0.62, 0]} castShadow>
            <sphereGeometry args={[0.145, 16, 14]} />
          </mesh>
          {/* Tailored sleeves */}
          <mesh material={fabricMat} position={[-0.56, 0.14, 0.01]} rotation={[0, 0, 0.1]} castShadow>
            <cylinderGeometry args={[0.135, 0.105, 1.06, 20]} />
          </mesh>
          <mesh material={fabricMat} position={[0.56, 0.14, 0.01]} rotation={[0, 0, -0.1]} castShadow>
            <cylinderGeometry args={[0.135, 0.105, 1.06, 20]} />
          </mesh>
          {/* Flush notched lapels */}
          <mesh material={fabricMat} position={[-0.12, 0.42, 0.155]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.085, 0.52, 0.028]} />
          </mesh>
          <mesh material={fabricMat} position={[0.12, 0.42, 0.155]} rotation={[0, 0, 0.22]}>
            <boxGeometry args={[0.085, 0.52, 0.028]} />
          </mesh>
          {/* Brass piping along lapel edge */}
          <mesh material={brassMat} position={[-0.08, 0.4, 0.17]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.014, 0.48, 0.012]} />
          </mesh>
          <mesh material={brassMat} position={[0.08, 0.4, 0.17]} rotation={[0, 0, 0.22]}>
            <boxGeometry args={[0.014, 0.48, 0.012]} />
          </mesh>
          {/* Buttons & pocket welt */}
          <mesh material={brassMat} position={[0.03, 0.02, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.018, 16]} />
          </mesh>
          <mesh material={brassMat} position={[0.03, -0.2, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.018, 16]} />
          </mesh>
          <mesh material={trimMat} position={[-0.24, -0.26, 0.155]}>
            <boxGeometry args={[0.2, 0.024, 0.015]} />
          </mesh>
          <mesh material={trimMat} position={[0.24, -0.26, 0.155]}>
            <boxGeometry args={[0.2, 0.024, 0.015]} />
          </mesh>
        </group>
      )}

      {type === 'saree' && (
        <group position={[0, 0.02, 0]}>
          {/* Graceful flared pleated skirt */}
          <mesh material={fabricMat} position={[0, -0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.25, 0.5, 1.44, 32]} />
          </mesh>
          {/* Subtle front pleat ridges */}
          {[-0.12, -0.04, 0.04, 0.12].map((x) => (
            <mesh key={x} material={fabricMat} position={[x, -0.24, 0.29]} rotation={[0.16, 0, 0]}>
              <boxGeometry args={[0.042, 1.38, 0.045]} />
            </mesh>
          ))}
          {/* Fitted silk blouse bodice */}
          <mesh material={fabricMat} position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.21, 0.42, 28]} />
          </mesh>
          {/* Flat architectural diagonal pallu ribbon (no thick tube!) */}
          <mesh
            geometry={sareeRibbon}
            material={fabricMat}
            position={[0.04, 0.12, 0.26]}
            rotation={[0.06, -0.1, -0.44]}
            scale={[0.82, 0.92, 1]}
            castShadow
          />
          {/* Fine zari border along pallu edge */}
          <mesh
            material={brassMat}
            position={[0.17, 0.16, 0.28]}
            rotation={[0.06, -0.1, -0.44]}
          >
            <boxGeometry args={[0.036, 1.56, 0.042]} />
          </mesh>
          {/* Bottom & waist zari selvedge bands */}
          <mesh material={brassMat} position={[0, -0.89, 0]}>
            <cylinderGeometry args={[0.495, 0.51, 0.1, 32]} />
          </mesh>
          <mesh material={brassMat} position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.018, 10, 32]} />
          </mesh>
        </group>
      )}

      {type === 'dress' && (
        <group position={[0, 0.04, 0]}>
          <mesh geometry={dressSkirt} material={fabricMat} castShadow receiveShadow />
          {/* Waistband accent */}
          <mesh material={trimMat} position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.23, 0.032, 12, 28]} />
          </mesh>
          {/* Shoulder straps */}
          <mesh material={trimMat} position={[-0.2, 0.98, 0]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.045, 0.24, 0.18]} />
          </mesh>
          <mesh material={trimMat} position={[0.2, 0.98, 0]} rotation={[0, 0, -0.1]}>
            <boxGeometry args={[0.045, 0.24, 0.18]} />
          </mesh>
        </group>
      )}

      {type === 'shirt' && (
        <group position={[0, 0.12, 0]}>
          <mesh geometry={kurtaBody} material={fabricMat} scale={[0.96, 0.72, 0.92]} position={[0, 0, -0.1]} castShadow />
          <mesh material={fabricMat} position={[-0.6, 0.42, 0]} rotation={[0, 0, 0.55]} castShadow>
            <cylinderGeometry args={[0.135, 0.105, 0.76, 16]} />
          </mesh>
          <mesh material={fabricMat} position={[0.6, 0.42, 0]} rotation={[0, 0, -0.55]} castShadow>
            <cylinderGeometry args={[0.135, 0.105, 0.76, 16]} />
          </mesh>
          <mesh material={trimMat} position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.19, 0.03, 12, 24]} />
          </mesh>
          {[0.58, 0.36, 0.14, -0.08, -0.3].map((y) => (
            <mesh key={y} material={brassMat} position={[0, y, 0.15]}>
              <sphereGeometry args={[0.02, 10, 10]} />
            </mesh>
          ))}
        </group>
      )}

      {type === 'trousers' && (
        <group position={[0, 0.04, 0]}>
          {/* Waistband */}
          <mesh material={fabricMat} position={[0, 0.86, 0]} castShadow>
            <boxGeometry args={[0.84, 0.18, 0.32]} />
          </mesh>
          <mesh material={trimMat} position={[0, 0.86, 0.165]}>
            <boxGeometry args={[0.86, 0.055, 0.03]} />
          </mesh>
          {/* Legs */}
          <mesh material={fabricMat} position={[-0.22, -0.04, 0]} rotation={[0, 0, -0.03]} castShadow receiveShadow>
            <cylinderGeometry args={[0.21, 0.16, 1.66, 20]} />
          </mesh>
          <mesh material={fabricMat} position={[0.22, -0.04, 0]} rotation={[0, 0, 0.03]} castShadow receiveShadow>
            <cylinderGeometry args={[0.21, 0.16, 1.66, 20]} />
          </mesh>
          {/* Brass button */}
          <mesh material={brassMat} position={[0, 0.86, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.02, 14]} />
          </mesh>
        </group>
      )}

      {type === 'bag' && (
        <group position={[0, -0.06, 0]}>
          {/* Main structured body */}
          <mesh material={fabricMat} position={[0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.28, 0.96, 0.44]} />
          </mesh>
          {/* Front flap line */}
          <mesh material={darkTrimMat} position={[0, 0.18, 0.225]}>
            <boxGeometry args={[1.2, 0.025, 0.02]} />
          </mesh>
          {/* Handles */}
          <mesh material={fabricMat} position={[0, 0.48, 0.12]} castShadow>
            <torusGeometry args={[0.3, 0.045, 14, 28, Math.PI]} />
          </mesh>
          <mesh material={fabricMat} position={[0, 0.48, -0.12]} castShadow>
            <torusGeometry args={[0.3, 0.045, 14, 28, Math.PI]} />
          </mesh>
          {/* Brass clasp & feet */}
          <mesh material={brassMat} position={[0, 0.12, 0.24]}>
            <boxGeometry args={[0.16, 0.1, 0.04]} />
          </mesh>
          {[-0.48, 0.48].map((x) => (
            <mesh key={x} material={brassMat} position={[x, -0.5, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.04, 12]} />
            </mesh>
          ))}
        </group>
      )}

      {type === 'shoe' && (
        <group position={[0, -0.25, 0]} rotation={[0, -0.4, 0]}>
          {/* Stacked leather sole */}
          <mesh material={darkTrimMat} position={[0, 0, 0]} castShadow>
            <boxGeometry args={[1.48, 0.11, 0.56]} />
          </mesh>
          {/* Heel block */}
          <mesh material={darkTrimMat} position={[-0.5, -0.09, 0]} castShadow>
            <boxGeometry args={[0.42, 0.14, 0.54]} />
          </mesh>
          {/* Upper vamp */}
          <mesh material={fabricMat} position={[-0.1, 0.2, 0]} castShadow>
            <boxGeometry args={[1.1, 0.34, 0.5]} />
          </mesh>
          {/* Rounded toe box */}
          <mesh material={fabricMat} position={[0.45, 0.15, 0]} scale={[1.3, 0.65, 0.94]} castShadow>
            <sphereGeometry args={[0.26, 20, 14]} />
          </mesh>
          {/* Penny strap */}
          <mesh material={brassMat} position={[0.06, 0.34, 0]}>
            <boxGeometry args={[0.22, 0.08, 0.54]} />
          </mesh>
        </group>
      )}

      {type === 'scarf' && (
        <group position={[0, 0.05, 0]}>
          <mesh material={fabricMat} position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.38, 0.11, 14, 28]} />
          </mesh>
          <mesh material={fabricMat} position={[-0.22, -0.1, 0.14]} rotation={[0.08, 0, -0.08]} castShadow>
            <boxGeometry args={[0.28, 1.18, 0.05]} />
          </mesh>
          <mesh material={fabricMat} position={[0.2, 0.02, -0.06]} rotation={[-0.08, 0, 0.08]} castShadow>
            <boxGeometry args={[0.28, 0.94, 0.05]} />
          </mesh>
          <mesh material={brassMat} position={[-0.22, -0.68, 0.19]}>
            <boxGeometry args={[0.29, 0.09, 0.06]} />
          </mesh>
          <mesh material={brassMat} position={[0.2, -0.44, -0.03]}>
            <boxGeometry args={[0.29, 0.09, 0.06]} />
          </mesh>
        </group>
      )}

      {type === 'jewelry' && (
        <group position={[0, 0.05, 0]}>
          <mesh material={brassMat} rotation={[0.35, 0.25, 0]} castShadow>
            <torusGeometry args={[0.56, 0.12, 20, 42, Math.PI * 1.65]} />
          </mesh>
          <mesh material={trimMat} position={[0, -0.35, 0.35]}>
            <sphereGeometry args={[0.11, 20, 20]} />
          </mesh>
          <mesh material={brassMat} position={[0, 0.52, -0.08]} rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.62, 0.025, 12, 42, Math.PI]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
