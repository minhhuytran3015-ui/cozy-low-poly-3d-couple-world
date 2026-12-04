import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  POOL_CENTER_X,
  POOL_CENTER_Z,
  POOL_DEPTH,
  POOL_FLOOR_Y,
  POOL_WATER_Y,
  POOL_WIDTH,
} from '../../data/roomConfig';

/**
 * Large, deep sunken Garden Swimming Pool in the Museum Room where both characters
 * can swim together, featuring underwater steps, aqua lighting, 2 swim rings, and a duck.
 */
export const SwimmingPool: React.FC = () => {
  const waterRef = useRef<THREE.Mesh>(null);
  const floatRingPinkRef = useRef<THREE.Group>(null);
  const floatRingMintRef = useRef<THREE.Group>(null);
  const duckRef = useRef<THREE.Group>(null);

  const deckRim = 0.32;
  const basinHeight = POOL_WATER_Y - POOL_FLOOR_Y + 0.08;
  const wallCenterY = POOL_FLOOR_Y + basinHeight / 2;

  useFrame(() => {
    const t = performance.now() * 0.001;

    if (waterRef.current) {
      waterRef.current.position.y = POOL_WATER_Y + Math.sin(t * 1.8) * 0.01;
    }

    if (floatRingPinkRef.current) {
      floatRingPinkRef.current.position.y = POOL_WATER_Y + 0.02 + Math.sin(t * 2.0) * 0.014;
      floatRingPinkRef.current.rotation.z = Math.sin(t * 1.3) * 0.06;
      floatRingPinkRef.current.rotation.y += 0.002;
    }

    if (floatRingMintRef.current) {
      floatRingMintRef.current.position.y = POOL_WATER_Y + 0.02 + Math.cos(t * 1.9) * 0.014;
      floatRingMintRef.current.rotation.z = Math.cos(t * 1.2) * 0.06;
      floatRingMintRef.current.rotation.y -= 0.002;
    }

    if (duckRef.current) {
      duckRef.current.position.y = POOL_WATER_Y + 0.03 + Math.cos(t * 2.4) * 0.012;
      duckRef.current.rotation.y = Math.sin(t * 0.6) * 0.4 - 0.5;
    }
  });

  return (
    <group name="garden-swimming-pool" position={[POOL_CENTER_X, 0, POOL_CENTER_Z]}>
      {/* Stone & Warm Wood Pool Deck Rim (flush with ground y=0..0.09) */}
      <mesh position={[0, 0.045, -(POOL_DEPTH / 2 + deckRim / 2)]} receiveShadow castShadow>
        <boxGeometry args={[POOL_WIDTH + deckRim * 2, 0.09, deckRim]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.045, POOL_DEPTH / 2 + deckRim / 2]} receiveShadow castShadow>
        <boxGeometry args={[POOL_WIDTH + deckRim * 2, 0.09, deckRim]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>
      <mesh position={[-(POOL_WIDTH / 2 + deckRim / 2), 0.045, 0]} receiveShadow castShadow>
        <boxGeometry args={[deckRim, 0.09, POOL_DEPTH]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>
      <mesh position={[POOL_WIDTH / 2 + deckRim / 2, 0.045, 0]} receiveShadow castShadow>
        <boxGeometry args={[deckRim, 0.09, POOL_DEPTH]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>

      {/* Deep Underwater Tiled Pool Floor */}
      <mesh position={[0, POOL_FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[POOL_WIDTH, POOL_DEPTH]} />
        <meshStandardMaterial color="#1f7a8c" roughness={0.5} />
      </mesh>

      {/* Deep Tiled Pool Basin Walls */}
      <mesh position={[0, wallCenterY, -POOL_DEPTH / 2]} receiveShadow>
        <boxGeometry args={[POOL_WIDTH, basinHeight, 0.06]} />
        <meshStandardMaterial color="#48cae4" roughness={0.45} />
      </mesh>
      <mesh position={[0, wallCenterY, POOL_DEPTH / 2]} receiveShadow>
        <boxGeometry args={[POOL_WIDTH, basinHeight, 0.06]} />
        <meshStandardMaterial color="#48cae4" roughness={0.45} />
      </mesh>
      <mesh position={[-POOL_WIDTH / 2, wallCenterY, 0]} receiveShadow>
        <boxGeometry args={[0.06, basinHeight, POOL_DEPTH]} />
        <meshStandardMaterial color="#48cae4" roughness={0.45} />
      </mesh>
      <mesh position={[POOL_WIDTH / 2, wallCenterY, 0]} receiveShadow>
        <boxGeometry args={[0.06, basinHeight, POOL_DEPTH]} />
        <meshStandardMaterial color="#48cae4" roughness={0.45} />
      </mesh>

      {/* Underwater Entry Steps on South-West Corner */}
      <mesh position={[-POOL_WIDTH / 2 + 0.35, -0.22, POOL_DEPTH / 2 - 0.5]} receiveShadow>
        <boxGeometry args={[0.6, 0.18, 0.9]} />
        <meshStandardMaterial color="#90e0ef" roughness={0.4} />
      </mesh>
      <mesh position={[-POOL_WIDTH / 2 + 0.65, -0.45, POOL_DEPTH / 2 - 0.5]} receiveShadow>
        <boxGeometry args={[0.5, 0.22, 0.9]} />
        <meshStandardMaterial color="#67d0e6" roughness={0.4} />
      </mesh>

      {/* Sparkling Translucent Deep Water Surface */}
      <mesh ref={waterRef} position={[0, POOL_WATER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[POOL_WIDTH - 0.06, POOL_DEPTH - 0.06]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          transparent
          opacity={0.68}
          roughness={0.08}
          metalness={0.05}
          reflectivity={0.9}
          depthWrite={false}
        />
      </mesh>

      {/* Dual Aqua Pool Lights */}
      <pointLight position={[-1.4, 0.55, 0]} intensity={0.65} distance={7.5} decay={1.5} color="#90e0ef" />
      <pointLight position={[1.4, 0.55, 0]} intensity={0.65} distance={7.5} decay={1.5} color="#90e0ef" />

      {/* Two Floating Swim Rings for the Couple */}
      <group ref={floatRingPinkRef} position={[-1.7, POOL_WATER_Y + 0.02, -0.6]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.28, 0.09, 12, 24]} />
          <meshStandardMaterial color="#ff758f" roughness={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <torusGeometry args={[0.28, 0.032, 8, 24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      </group>

      <group ref={floatRingMintRef} position={[1.8, POOL_WATER_Y + 0.02, 0.7]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.28, 0.09, 12, 24]} />
          <meshStandardMaterial color="#52b788" roughness={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <torusGeometry args={[0.28, 0.032, 8, 24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      </group>

      {/* Cute Floating Rubber Duck */}
      <group ref={duckRef} position={[1.4, POOL_WATER_Y + 0.03, -0.8]}>
        <mesh castShadow>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial color="#ffd166" roughness={0.4} />
        </mesh>
        <mesh position={[0.065, 0.105, 0]} castShadow>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#ffd166" roughness={0.4} />
        </mesh>
        <mesh position={[0.14, 0.1, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.026, 0.055, 6]} />
          <meshStandardMaterial color="#f77f00" roughness={0.5} />
        </mesh>
      </group>

      {/* Stainless Steel Pool Ladder */}
      <group position={[-2.1, 0.05, POOL_DEPTH / 2]}>
        <mesh position={[-0.14, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.55, 8]} />
          <meshStandardMaterial color="#d8dee9" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.14, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.55, 8]} />
          <meshStandardMaterial color="#d8dee9" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.36, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
          <meshStandardMaterial color="#d8dee9" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

export default SwimmingPool;
