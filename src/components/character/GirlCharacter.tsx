import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterNameTag from './CharacterNameTag';
import PhotoHead from './PhotoHead';
import { animateCharacterLimbs } from './characterAnim';
import type { CharacterTransformData } from './BoyCharacter';
import type { EmoteType } from '../../hooks/useMultiplayer';

interface GirlCharacterProps {
  transformRef: React.MutableRefObject<CharacterTransformData>;
  isActive: boolean;
  emote?: EmoteType | null;
  chatBubble?: string | null;
}

export const GirlCharacter: React.FC<GirlCharacterProps> = ({
  transformRef,
  isActive,
  emote = null,
  chatBubble = null,
}) => {
  const rootGroupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const indicatorRef = useRef<THREE.Group>(null);

  const animState = useRef({
    walkCycle: 0,
    idleCycle: 0,
    currentRotation: 0,
  });

  useFrame((_, delta) => {
    if (!rootGroupRef.current) return;
    const t = transformRef.current;

    // Directly update position from mutable transform ref
    rootGroupRef.current.position.set(t.position.x, t.position.y, t.position.z);

    // Shortest path angle rotation
    let diff = t.rotation - animState.current.currentRotation;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    animState.current.currentRotation += diff * Math.min(1, delta * 12);
    rootGroupRef.current.rotation.y = animState.current.currentRotation;

    // Procedural Animation (walk / idle / swim)
    animateCharacterLimbs(
      {
        body: bodyRef.current,
        head: headRef.current,
        leftLeg: leftLegRef.current,
        rightLeg: rightLegRef.current,
        leftArm: leftArmRef.current,
        rightArm: rightArmRef.current,
      },
      animState.current,
      t,
      delta
    );

    // Active indicator animation
    if (indicatorRef.current && isActive) {
      indicatorRef.current.position.y = 1.62 + Math.sin(animState.current.idleCycle * 3) * 0.04;
      indicatorRef.current.rotation.y += delta * 1.5;
    }
  });

  // Color palette for Girl (Soft pastel dusty rose sweater, cozy cream bottoms)
  const skin = '#ffe9d9';
  const sweater = '#e29686';
  const bottoms = '#f4eae0';
  const shoes = '#c27668';

  return (
    <group ref={rootGroupRef} name="girl-character">
      {/* Floating 3D Name Tag */}
      <CharacterNameTag
        type="girl"
        isActive={isActive}
        offsetY={1.95}
        emote={emote}
        chatBubble={chatBubble}
      />

      {/* Active Indicator Pin (Shows who is controlled) */}
      {isActive && (
        <group ref={indicatorRef} position={[0, 1.62, 0]}>
          <mesh>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial
              color="#f28482"
              emissive="#ff9999"
              emissiveIntensity={0.65}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}

      {/* Shadow receiver/soft base shadow */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.26, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.16} />
      </mesh>

      {/* =========================================
          LEGS (Pivot at hips y = 0.44)
          ========================================= */}
      {/* Left Leg */}
      <group ref={leftLegRef} position={[-0.11, 0.44, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <capsuleGeometry args={[0.065, 0.28, 6, 8]} />
          <meshStandardMaterial color={bottoms} roughness={0.7} />
        </mesh>
        {/* Left Shoe */}
        <mesh position={[0, -0.38, 0.03]} castShadow>
          <boxGeometry args={[0.12, 0.08, 0.17]} />
          <meshStandardMaterial color={shoes} roughness={0.5} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={rightLegRef} position={[0.11, 0.44, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <capsuleGeometry args={[0.065, 0.28, 6, 8]} />
          <meshStandardMaterial color={bottoms} roughness={0.7} />
        </mesh>
        {/* Right Shoe */}
        <mesh position={[0, -0.38, 0.03]} castShadow>
          <boxGeometry args={[0.12, 0.08, 0.17]} />
          <meshStandardMaterial color={shoes} roughness={0.5} />
        </mesh>
      </group>

      {/* =========================================
          TORSO / BODY (y = 0.44 to 0.82)
          ========================================= */}
      <group ref={bodyRef} position={[0, 0.44, 0]}>
        {/* Oversized Pastel Sweater */}
        <mesh position={[0, 0.18, 0]} castShadow>
          <capsuleGeometry args={[0.19, 0.18, 8, 12]} />
          <meshStandardMaterial color={sweater} roughness={0.75} />
        </mesh>

        {/* Cozy sweater roll collar */}
        <mesh position={[0, 0.32, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 0.06, 12]} />
          <meshStandardMaterial color="#fcece8" roughness={0.8} />
        </mesh>

        {/* Left Arm (Pivot at shoulder) */}
        <group ref={leftArmRef} position={[-0.23, 0.3, 0]}>
          <mesh position={[0, -0.16, 0]} rotation={[0, 0, 0.1]} castShadow>
            <capsuleGeometry args={[0.05, 0.22, 6, 8]} />
            <meshStandardMaterial color={sweater} roughness={0.75} />
          </mesh>
          {/* Hand */}
          <mesh position={[-0.01, -0.3, 0]} castShadow>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={skin} roughness={0.6} />
          </mesh>
        </group>

        {/* Right Arm (Pivot at shoulder) */}
        <group ref={rightArmRef} position={[0.23, 0.3, 0]}>
          <mesh position={[0, -0.16, 0]} rotation={[0, 0, -0.1]} castShadow>
            <capsuleGeometry args={[0.05, 0.22, 6, 8]} />
            <meshStandardMaterial color={sweater} roughness={0.75} />
          </mesh>
          {/* Hand */}
          <mesh position={[0.01, -0.3, 0]} castShadow>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={skin} roughness={0.6} />
          </mesh>
        </group>

        {/* =========================================
            HEAD (Pivot at neck y = 0.38) - Real Photo Sticker (Kiểu 2)
            ========================================= */}
        <group ref={headRef} position={[0, 0.38, 0]}>
          <PhotoHead imageSrc="/characters/ngoc-han-head.jpg" borderColor="#e07a5f" />
        </group>
      </group>
    </group>
  );
};

export default GirlCharacter;
