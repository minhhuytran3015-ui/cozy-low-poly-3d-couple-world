import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  POOL_CENTER_X,
  POOL_CENTER_Z,
  POOL_DEPTH,
  POOL_WIDTH,
} from '../../data/roomConfig';

/**
 * Cozy Garden Swimming Pool inside the Museum Room with animated turquoise water,
 * tiled basin, stone deck rim, pool ladder, and floating swim ring & rubber duck.
 */
export const SwimmingPool: React.FC = () => {
  const waterRef = useRef<THREE.Mesh>(null);
  const floatRingRef = useRef<THREE.Group>(null);
  const duckRef = useRef<THREE.Group>(null);

  const deckRim = 0.28;
  const waterY = 0.12;

  useFrame(() => {
    const t = performance.now() * 0.001;

    if (waterRef.current) {
      waterRef.current.position.y = waterY + Math.sin(t * 1.8) * 0.007;
    }

    if (floatRingRef.current) {
      floatRingRef.current.position.y = 0.145 + Math.sin(t * 2.1) * 0.012;
      floatRingRef.current.rotation.z = Math.sin(t * 1.4) * 0.05;
      floatRingRef.current.rotation.y += 0.002;
    }

    if (duckRef.current) {
      duckRef.current.position.y = 0.155 + Math.cos(t * 2.4) * 0.01;
      duckRef.current.rotation.y = Math.sin(t * 0.6) * 0.35 - 0.5;
    }
  });

  return (
    <group name="garden-swimming-pool" position={[POOL_CENTER_X, 0, POOL_CENTER_Z]}>
      {/* Stone & Warm Wood Pool Deck Rim (4 sides around the basin) */}
      {/* North Rim */}
      <mesh position={[0, 0.075, -(POOL_DEPTH / 2 + deckRim / 2)]} receiveShadow castShadow>
        <boxGeometry args={[POOL_WIDTH + deckRim * 2, 0.15, deckRim]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>
      {/* South Rim */}
      <mesh position={[0, 0.075, POOL_DEPTH / 2 + deckRim / 2]} receiveShadow castShadow>
        <boxGeometry args={[POOL_WIDTH + deckRim * 2, 0.15, deckRim]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>
      {/* West Rim */}
      <mesh position={[-(POOL_WIDTH / 2 + deckRim / 2), 0.075, 0]} receiveShadow castShadow>
        <boxGeometry args={[deckRim, 0.15, POOL_DEPTH]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>
      {/* East Rim */}
      <mesh position={[POOL_WIDTH / 2 + deckRim / 2, 0.075, 0]} receiveShadow castShadow>
        <boxGeometry args={[deckRim, 0.15, POOL_DEPTH]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.8} />
      </mesh>

      {/* Tiled Pool Floor (sits cleanly above ground plane y=0.002) */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[POOL_WIDTH, POOL_DEPTH]} />
        <meshStandardMaterial color="#2a9d8f" roughness={0.5} />
      </mesh>

      {/* Inner Pool Tile Walls */}
      <mesh position={[0, 0.075, -POOL_DEPTH / 2]} receiveShadow>
        <boxGeometry args={[POOL_WIDTH, 0.14, 0.04]} />
        <meshStandardMaterial color="#52b6c9" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.075, POOL_DEPTH / 2]} receiveShadow>
        <boxGeometry args={[POOL_WIDTH, 0.14, 0.04]} />
        <meshStandardMaterial color="#52b6c9" roughness={0.45} />
      </mesh>
      <mesh position={[-POOL_WIDTH / 2, 0.075, 0]} receiveShadow>
        <boxGeometry args={[0.04, 0.14, POOL_DEPTH]} />
        <meshStandardMaterial color="#52b6c9" roughness={0.45} />
      </mesh>
      <mesh position={[POOL_WIDTH / 2, 0.075, 0]} receiveShadow>
        <boxGeometry args={[0.04, 0.14, POOL_DEPTH]} />
        <meshStandardMaterial color="#52b6c9" roughness={0.45} />
      </mesh>

      {/* Sparkling Translucent Water Surface */}
      <mesh ref={waterRef} position={[0, waterY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[POOL_WIDTH - 0.04, POOL_DEPTH - 0.04]} />
        <meshPhysicalMaterial
          color="#48cae4"
          transparent
          opacity={0.72}
          roughness={0.08}
          metalness={0.05}
          reflectivity={0.9}
          depthWrite={false}
        />
      </mesh>

      {/* Soft Aqua Pool Glow */}
      <pointLight
        position={[0, 0.45, 0]}
        intensity={0.55}
        distance={6}
        decay={1.6}
        color="#90e0ef"
      />

      {/* Cute Floating Swim Ring */}
      <group ref={floatRingRef} position={[-0.95, 0.065, 0.25]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.26, 0.085, 12, 24]} />
          <meshStandardMaterial color="#ff758f" roughness={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <torusGeometry args={[0.26, 0.03, 8, 24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      </group>

      {/* Cute Floating Rubber Duck */}
      <group ref={duckRef} position={[1.1, 0.075, -0.35]}>
        {/* Duck Body */}
        <mesh castShadow>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial color="#ffd166" roughness={0.4} />
        </mesh>
        {/* Duck Head */}
        <mesh position={[0.06, 0.1, 0]} castShadow>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#ffd166" roughness={0.4} />
        </mesh>
        {/* Duck Beak */}
        <mesh position={[0.13, 0.095, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.025, 0.05, 6]} />
          <meshStandardMaterial color="#f77f00" roughness={0.5} />
        </mesh>
      </group>

      {/* Small Stainless Steel Pool Ladder on South-West Edge */}
      <group position={[-1.4, 0.07, POOL_DEPTH / 2]}>
        <mesh position={[-0.14, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.36, 8]} />
          <meshStandardMaterial color="#d8dee9" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.14, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.36, 8]} />
          <meshStandardMaterial color="#d8dee9" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.26, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.3, 8]} />
          <meshStandardMaterial color="#d8dee9" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

export default SwimmingPool;
