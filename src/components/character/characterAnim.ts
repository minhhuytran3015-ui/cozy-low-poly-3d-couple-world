import * as THREE from 'three';

export interface CharacterLimbRefs {
  body: THREE.Group | null;
  head: THREE.Group | null;
  leftLeg: THREE.Group | null;
  rightLeg: THREE.Group | null;
  leftArm: THREE.Group | null;
  rightArm: THREE.Group | null;
}

export interface CharacterAnimState {
  walkCycle: number;
  idleCycle: number;
  currentRotation: number;
}

export function animateCharacterLimbs(
  limbs: CharacterLimbRefs,
  anim: CharacterAnimState,
  state: { isMoving: boolean; isSprinting: boolean; isSwimming?: boolean },
  delta: number
) {
  const dampFactor = Math.min(1, delta * 8);

  if (state.isSwimming) {
    const swimSpeed = state.isMoving ? (state.isSprinting ? 10 : 7) : 3.2;
    anim.walkCycle += delta * swimSpeed;
    const cycle = anim.walkCycle;

    // Breaststroke / flutter kick
    const kickAmp = state.isMoving ? 0.5 : 0.25;
    if (limbs.leftLeg) {
      limbs.leftLeg.rotation.x = THREE.MathUtils.lerp(
        limbs.leftLeg.rotation.x,
        0.25 + Math.sin(cycle * 1.5) * kickAmp,
        dampFactor
      );
    }
    if (limbs.rightLeg) {
      limbs.rightLeg.rotation.x = THREE.MathUtils.lerp(
        limbs.rightLeg.rotation.x,
        0.25 - Math.sin(cycle * 1.5) * kickAmp,
        dampFactor
      );
    }

    // Swimming arm sweep
    const armSweep = state.isMoving ? 0.75 : 0.35;
    if (limbs.leftArm) {
      limbs.leftArm.rotation.x = THREE.MathUtils.lerp(
        limbs.leftArm.rotation.x,
        -0.85 + Math.sin(cycle) * armSweep,
        dampFactor
      );
      limbs.leftArm.rotation.z = THREE.MathUtils.lerp(
        limbs.leftArm.rotation.z,
        0.45 + Math.cos(cycle) * 0.32,
        dampFactor
      );
    }
    if (limbs.rightArm) {
      limbs.rightArm.rotation.x = THREE.MathUtils.lerp(
        limbs.rightArm.rotation.x,
        -0.85 + Math.sin(cycle) * armSweep,
        dampFactor
      );
      limbs.rightArm.rotation.z = THREE.MathUtils.lerp(
        limbs.rightArm.rotation.z,
        -0.45 - Math.cos(cycle) * 0.32,
        dampFactor
      );
    }

    if (limbs.body) {
      const targetTilt = state.isMoving ? 0.38 : 0.12;
      limbs.body.rotation.x = THREE.MathUtils.lerp(limbs.body.rotation.x, targetTilt, dampFactor);
      limbs.body.position.y = 0.44 + Math.sin(cycle) * 0.02;
    }
    if (limbs.head) {
      limbs.head.rotation.x = THREE.MathUtils.lerp(limbs.head.rotation.x, -0.18, dampFactor);
      limbs.head.rotation.z = THREE.MathUtils.lerp(limbs.head.rotation.z, 0, dampFactor);
    }
    return;
  }

  // Return torso upright when out of water
  if (limbs.body) {
    limbs.body.rotation.x = THREE.MathUtils.lerp(limbs.body.rotation.x, 0, dampFactor);
  }
  if (limbs.head) {
    limbs.head.rotation.x = THREE.MathUtils.lerp(limbs.head.rotation.x, 0, dampFactor);
  }

  if (state.isMoving) {
    const walkSpeed = state.isSprinting ? 14 : 9.5;
    anim.walkCycle += delta * walkSpeed;
    const cycle = anim.walkCycle;

    const legAmplitude = state.isSprinting ? 0.75 : 0.55;
    if (limbs.leftLeg) limbs.leftLeg.rotation.x = Math.sin(cycle) * legAmplitude;
    if (limbs.rightLeg) limbs.rightLeg.rotation.x = -Math.sin(cycle) * legAmplitude;

    const armAmplitude = state.isSprinting ? 0.65 : 0.45;
    if (limbs.leftArm) {
      limbs.leftArm.rotation.x = -Math.sin(cycle) * armAmplitude;
      limbs.leftArm.rotation.z = THREE.MathUtils.lerp(limbs.leftArm.rotation.z, 0.08, dampFactor);
    }
    if (limbs.rightArm) {
      limbs.rightArm.rotation.x = Math.sin(cycle) * armAmplitude;
      limbs.rightArm.rotation.z = THREE.MathUtils.lerp(limbs.rightArm.rotation.z, -0.08, dampFactor);
    }

    if (limbs.body) {
      limbs.body.position.y = 0.44 + Math.abs(Math.sin(cycle)) * 0.04;
    }
    if (limbs.head) {
      limbs.head.rotation.z = Math.sin(cycle) * 0.04;
    }
  } else {
    anim.idleCycle += delta * 2.2;
    const idle = anim.idleCycle;

    if (limbs.leftLeg) {
      limbs.leftLeg.rotation.x = THREE.MathUtils.lerp(limbs.leftLeg.rotation.x, 0, dampFactor);
    }
    if (limbs.rightLeg) {
      limbs.rightLeg.rotation.x = THREE.MathUtils.lerp(limbs.rightLeg.rotation.x, 0, dampFactor);
    }
    if (limbs.leftArm) {
      limbs.leftArm.rotation.x = THREE.MathUtils.lerp(limbs.leftArm.rotation.x, 0, dampFactor);
      limbs.leftArm.rotation.z = 0.12 + Math.sin(idle) * 0.02;
    }
    if (limbs.rightArm) {
      limbs.rightArm.rotation.x = THREE.MathUtils.lerp(limbs.rightArm.rotation.x, 0, dampFactor);
      limbs.rightArm.rotation.z = -0.12 - Math.sin(idle) * 0.02;
    }
    if (limbs.body) {
      limbs.body.position.y = 0.44 + Math.sin(idle) * 0.015;
    }
    if (limbs.head) {
      limbs.head.rotation.x = Math.sin(idle) * 0.025;
      limbs.head.rotation.z = THREE.MathUtils.lerp(limbs.head.rotation.z, 0, dampFactor);
    }
  }
}
