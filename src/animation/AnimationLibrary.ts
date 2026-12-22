import { AnimationClip, NEUTRAL_POSE, SkeletalPose } from './SkeletonTypes';
import { resolveFullPose } from './PoseEvaluator';

/**
 * Character-specific base stances so every fighter looks unmistakably unique
 * even in neutral idle without any VFX.
 */
export const CHARACTER_BASE_STANCES: Record<string, SkeletalPose> = {
  vanta: resolveFullPose({
    torsoTilt: 0.12,
    torsoTwist: 0.35,
    headTilt: -0.06,
    frontArm: { shoulderAngle: 0.62, elbowAngle: 0.85, wristAngle: -0.15 },
    backArm: { shoulderAngle: -0.45, elbowAngle: 1.25, wristAngle: 0.2 },
    frontLeg: { hipAngle: 0.38, kneeAngle: -0.42, ankleAngle: 0.05 },
    backLeg: { hipAngle: -0.42, kneeAngle: -0.35, ankleAngle: 0.1 },
    weaponAngleOffset: 0.22,
    weaponGlow: 0.65
  }),
  bastion: resolveFullPose({
    hipY: -28,
    torsoTilt: 0.18,
    torsoTwist: 0.45,
    headTilt: -0.1,
    frontArm: { shoulderAngle: 0.65, elbowAngle: 1.35, wristAngle: 0.1 },
    backArm: { shoulderAngle: -0.25, elbowAngle: 1.45, wristAngle: 0.1 },
    frontLeg: { hipAngle: 0.44, kneeAngle: -0.52, ankleAngle: 0.06 },
    backLeg: { hipAngle: -0.48, kneeAngle: -0.46, ankleAngle: 0.08 },
    weaponGlow: 0.75
  }),
  phase: resolveFullPose({
    hipY: -25,
    torsoTilt: 0.32,
    torsoTwist: 0.5,
    headTilt: -0.2,
    frontArm: { shoulderAngle: 0.85, elbowAngle: 0.85, wristAngle: -0.6 },
    backArm: { shoulderAngle: -0.85, elbowAngle: 0.95, wristAngle: -0.5 },
    frontLeg: { hipAngle: 0.52, kneeAngle: -0.68, ankleAngle: 0.12 },
    backLeg: { hipAngle: -0.55, kneeAngle: -0.52, ankleAngle: 0.14 },
    capeSway: 0.4,
    weaponAngleOffset: -0.85,
    weaponGlow: 0.7
  }),
  zero: resolveFullPose({
    hipY: -30,
    torsoTilt: 0.05,
    torsoTwist: 0.55,
    headTilt: -0.02,
    frontArm: { shoulderAngle: 1.15, elbowAngle: 0.35, wristAngle: 0.05 },
    backArm: { shoulderAngle: 0.55, elbowAngle: 1.15, wristAngle: 0.1 },
    frontLeg: { hipAngle: 0.32, kneeAngle: -0.32, ankleAngle: 0.04 },
    backLeg: { hipAngle: -0.40, kneeAngle: -0.34, ankleAngle: 0.08 },
    weaponAngleOffset: 0.0,
    weaponGlow: 0.8
  })
};

export const ANIMATION_CLIPS: Record<string, AnimationClip> = {
  // =========================================================================
  // 1. IDLE & BREATHING CYCLES
  // =========================================================================
  idle: {
    id: 'idle',
    category: 'locomotion',
    durationTicks: 54,
    loop: true,
    interruptible: true,
    blendTicks: 5,
    keyframes: [
      { t: 0.0, pose: { torsoSquash: 1.0, headBob: 0, capeSway: 0.1 } },
      {
        t: 0.5,
        easing: 'easeInOut',
        pose: {
          torsoSquash: 0.96,
          headBob: 1.2,
          torsoTilt: 0.14,
          frontLeg: { hipAngle: 0.42, kneeAngle: -0.5, ankleAngle: 0.06 },
          backLeg: { hipAngle: -0.44, kneeAngle: -0.44, ankleAngle: 0.08 },
          capeSway: -0.25
        }
      },
      { t: 1.0, pose: { torsoSquash: 1.0, headBob: 0, capeSway: 0.1 } }
    ]
  },

  // =========================================================================
  // 2. LOCOMOTION (FULL STRIDE CYCLE WITH COUNTER-SWINGING ARMS & WEIGHT SHIFT)
  // =========================================================================
  walk_forward: {
    id: 'walk_forward',
    category: 'locomotion',
    durationTicks: 26,
    loop: true,
    interruptible: true,
    blendTicks: 4,
    keyframes: [
      {
        t: 0.0,
        pose: {
          torsoTilt: 0.24,
          torsoTwist: 0.35,
          headTilt: -0.14,
          frontLeg: { hipAngle: 0.62, kneeAngle: -0.22, ankleAngle: 0.15 },
          backLeg: { hipAngle: -0.52, kneeAngle: -0.38, ankleAngle: -0.1 },
          frontArm: { shoulderAngle: -0.25, elbowAngle: 1.15, wristAngle: 0.1 },
          backArm: { shoulderAngle: 0.65, elbowAngle: 1.0, wristAngle: 0.1 },
          capeSway: -0.85
        }
      },
      {
        t: 0.25,
        easing: 'easeOut',
        pose: {
          torsoTilt: 0.28,
          torsoTwist: 0.0,
          headTilt: -0.16,
          torsoSquash: 0.95,
          frontLeg: { hipAngle: 0.15, kneeAngle: -0.32, ankleAngle: 0.02 },
          backLeg: { hipAngle: -0.1, kneeAngle: -0.85, ankleAngle: -0.2 },
          frontArm: { shoulderAngle: 0.25, elbowAngle: 1.05, wristAngle: 0.1 },
          backArm: { shoulderAngle: 0.15, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: -1.1
        }
      },
      {
        t: 0.5,
        easing: 'easeInOut',
        pose: {
          torsoTilt: 0.24,
          torsoTwist: -0.35,
          headTilt: -0.14,
          frontLeg: { hipAngle: -0.52, kneeAngle: -0.38, ankleAngle: -0.1 },
          backLeg: { hipAngle: 0.62, kneeAngle: -0.22, ankleAngle: 0.15 },
          frontArm: { shoulderAngle: 0.65, elbowAngle: 1.0, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.25, elbowAngle: 1.15, wristAngle: 0.1 },
          capeSway: -0.9
        }
      },
      {
        t: 0.75,
        easing: 'easeOut',
        pose: {
          torsoTilt: 0.28,
          torsoTwist: 0.0,
          headTilt: -0.16,
          torsoSquash: 0.95,
          frontLeg: { hipAngle: -0.1, kneeAngle: -0.85, ankleAngle: -0.2 },
          backLeg: { hipAngle: 0.15, kneeAngle: -0.32, ankleAngle: 0.02 },
          frontArm: { shoulderAngle: 0.15, elbowAngle: 1.1, wristAngle: 0.1 },
          backArm: { shoulderAngle: 0.25, elbowAngle: 1.05, wristAngle: 0.1 },
          capeSway: -1.1
        }
      },
      {
        t: 1.0,
        pose: {
          torsoTilt: 0.24,
          torsoTwist: 0.35,
          headTilt: -0.14,
          frontLeg: { hipAngle: 0.62, kneeAngle: -0.22, ankleAngle: 0.15 },
          backLeg: { hipAngle: -0.52, kneeAngle: -0.38, ankleAngle: -0.1 },
          frontArm: { shoulderAngle: -0.25, elbowAngle: 1.15, wristAngle: 0.1 },
          backArm: { shoulderAngle: 0.65, elbowAngle: 1.0, wristAngle: 0.1 },
          capeSway: -0.85
        }
      }
    ]
  },

  walk_backward: {
    id: 'walk_backward',
    category: 'locomotion',
    durationTicks: 28,
    loop: true,
    interruptible: true,
    blendTicks: 4,
    keyframes: [
      {
        t: 0.0,
        pose: {
          torsoTilt: -0.08,
          torsoTwist: 0.3,
          headTilt: 0.08,
          frontLeg: { hipAngle: 0.45, kneeAngle: -0.45, ankleAngle: 0.05 },
          backLeg: { hipAngle: -0.55, kneeAngle: -0.25, ankleAngle: 0.0 },
          frontArm: { shoulderAngle: 0.75, elbowAngle: 1.25, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.2, elbowAngle: 1.35, wristAngle: 0.1 },
          capeSway: 0.75
        }
      },
      {
        t: 0.5,
        easing: 'easeInOut',
        pose: {
          torsoTilt: -0.12,
          torsoTwist: 0.15,
          headTilt: 0.1,
          frontLeg: { hipAngle: 0.12, kneeAngle: -0.65, ankleAngle: 0.05 },
          backLeg: { hipAngle: -0.15, kneeAngle: -0.4, ankleAngle: 0.05 },
          frontArm: { shoulderAngle: 0.6, elbowAngle: 1.3, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.35, elbowAngle: 1.2, wristAngle: 0.1 },
          capeSway: 0.95
        }
      },
      {
        t: 1.0,
        pose: {
          torsoTilt: -0.08,
          torsoTwist: 0.3,
          headTilt: 0.08,
          frontLeg: { hipAngle: 0.45, kneeAngle: -0.45, ankleAngle: 0.05 },
          backLeg: { hipAngle: -0.55, kneeAngle: -0.25, ankleAngle: 0.0 },
          frontArm: { shoulderAngle: 0.75, elbowAngle: 1.25, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.2, elbowAngle: 1.35, wristAngle: 0.1 },
          capeSway: 0.75
        }
      }
    ]
  },

  crouch: {
    id: 'crouch',
    category: 'locomotion',
    durationTicks: 30,
    loop: true,
    interruptible: true,
    blendTicks: 4,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -18,
          torsoTilt: 0.35,
          torsoTwist: 0.3,
          torsoSquash: 0.86,
          headTilt: -0.24,
          frontLeg: { hipAngle: 0.85, kneeAngle: -1.45, ankleAngle: 0.25 },
          backLeg: { hipAngle: -0.65, kneeAngle: -1.15, ankleAngle: 0.35 },
          frontArm: { shoulderAngle: 0.55, elbowAngle: 1.25, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.35, elbowAngle: 1.35, wristAngle: 0.1 },
          capeSway: -0.4
        }
      },
      {
        t: 0.5,
        easing: 'easeInOut',
        pose: {
          hipY: -17,
          torsoTilt: 0.38,
          torsoTwist: 0.3,
          torsoSquash: 0.84,
          headTilt: -0.26,
          frontLeg: { hipAngle: 0.88, kneeAngle: -1.5, ankleAngle: 0.25 },
          backLeg: { hipAngle: -0.68, kneeAngle: -1.2, ankleAngle: 0.35 },
          frontArm: { shoulderAngle: 0.6, elbowAngle: 1.28, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.35, elbowAngle: 1.35, wristAngle: 0.1 },
          capeSway: -0.5
        }
      },
      {
        t: 1.0,
        pose: {
          hipY: -18,
          torsoTilt: 0.35,
          torsoTwist: 0.3,
          torsoSquash: 0.86,
          headTilt: -0.24,
          frontLeg: { hipAngle: 0.85, kneeAngle: -1.45, ankleAngle: 0.25 },
          backLeg: { hipAngle: -0.65, kneeAngle: -1.15, ankleAngle: 0.35 },
          frontArm: { shoulderAngle: 0.55, elbowAngle: 1.25, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.35, elbowAngle: 1.35, wristAngle: 0.1 },
          capeSway: -0.4
        }
      }
    ]
  },

  // =========================================================================
  // 3. MULTI-PHASE JUMP & AERIAL LOCOMOTION
  // =========================================================================
  jump_rise: {
    id: 'jump_rise',
    category: 'jump',
    durationTicks: 16,
    loop: false,
    interruptible: true,
    blendTicks: 2,
    keyframes: [
      // Takeoff spring extension
      {
        t: 0.0,
        pose: {
          hipY: -22,
          torsoTilt: 0.26,
          torsoSquash: 0.85,
          headTilt: -0.15,
          frontLeg: { hipAngle: 0.72, kneeAngle: -1.2, ankleAngle: 0.2 },
          backLeg: { hipAngle: -0.55, kneeAngle: -1.0, ankleAngle: 0.2 },
          frontArm: { shoulderAngle: -0.35, elbowAngle: 1.1, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.55, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: -0.6
        }
      },
      // Explosive upward drive
      {
        t: 0.4,
        easing: 'easeOut',
        pose: {
          hipY: -34,
          torsoTilt: 0.08,
          torsoSquash: 1.1,
          headTilt: -0.05,
          frontLeg: { hipAngle: 0.78, kneeAngle: -1.25, ankleAngle: -0.2 },
          backLeg: { hipAngle: -0.25, kneeAngle: -0.18, ankleAngle: -0.35 },
          frontArm: { shoulderAngle: 1.45, elbowAngle: 0.55, wristAngle: 0.0 },
          backArm: { shoulderAngle: -0.65, elbowAngle: 0.9, wristAngle: 0.0 },
          capeSway: 0.85
        }
      },
      // Tucking toward apex
      {
        t: 1.0,
        easing: 'easeInOut',
        pose: {
          hipY: -32,
          torsoTilt: 0.18,
          torsoSquash: 1.0,
          headTilt: -0.08,
          frontLeg: { hipAngle: 0.95, kneeAngle: -1.4, ankleAngle: -0.1 },
          backLeg: { hipAngle: -0.15, kneeAngle: -0.95, ankleAngle: -0.2 },
          frontArm: { shoulderAngle: 0.95, elbowAngle: 1.05, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.55, elbowAngle: 1.15, wristAngle: 0.1 },
          capeSway: 0.5
        }
      }
    ]
  },

  jump_fall: {
    id: 'jump_fall',
    category: 'jump',
    durationTicks: 18,
    loop: false,
    interruptible: true,
    blendTicks: 3,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -32,
          torsoTilt: 0.12,
          torsoSquash: 1.0,
          headTilt: 0.06,
          frontLeg: { hipAngle: 0.65, kneeAngle: -0.85, ankleAngle: -0.1 },
          backLeg: { hipAngle: -0.3, kneeAngle: -0.7, ankleAngle: -0.15 },
          frontArm: { shoulderAngle: 1.25, elbowAngle: 0.7, wristAngle: 0.0 },
          backArm: { shoulderAngle: -0.95, elbowAngle: 0.75, wristAngle: 0.0 },
          capeSway: -1.1
        }
      },
      {
        t: 1.0,
        easing: 'easeIn',
        pose: {
          hipY: -30,
          torsoTilt: 0.2,
          torsoSquash: 1.04,
          headTilt: 0.12,
          frontLeg: { hipAngle: 0.42, kneeAngle: -0.32, ankleAngle: 0.05 },
          backLeg: { hipAngle: -0.45, kneeAngle: -0.35, ankleAngle: 0.05 },
          frontArm: { shoulderAngle: 1.55, elbowAngle: 0.5, wristAngle: 0.0 },
          backArm: { shoulderAngle: -1.15, elbowAngle: 0.6, wristAngle: 0.0 },
          capeSway: -1.35
        }
      }
    ]
  },

  jump_land: {
    id: 'jump_land',
    category: 'jump',
    durationTicks: 8,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -20,
          torsoTilt: 0.36,
          torsoSquash: 0.82,
          headTilt: -0.18,
          frontLeg: { hipAngle: 0.85, kneeAngle: -1.38, ankleAngle: 0.22 },
          backLeg: { hipAngle: -0.62, kneeAngle: -1.12, ankleAngle: 0.25 },
          frontArm: { shoulderAngle: 0.95, elbowAngle: 0.85, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.85, elbowAngle: 0.9, wristAngle: 0.1 },
          capeSway: -0.6
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: { ...NEUTRAL_POSE }
      }
    ]
  },

  // =========================================================================
  // 4. FULL-BODY COMBAT ANIMATIONS (STARTUP -> ACTIVE -> RECOVERY)
  // =========================================================================
  light_startup: {
    id: 'light_startup',
    category: 'combat',
    durationTicks: 6,
    loop: false,
    interruptible: false,
    blendTicks: 2,
    keyframes: [
      {
        t: 0.0,
        pose: {
          torsoTilt: -0.05,
          torsoTwist: -0.55,
          headTilt: 0.04,
          frontLeg: { hipAngle: 0.32, kneeAngle: -0.45, ankleAngle: 0.05 },
          backLeg: { hipAngle: -0.48, kneeAngle: -0.42, ankleAngle: 0.08 },
          frontArm: { shoulderAngle: -0.35, elbowAngle: 1.55, wristAngle: -0.3 },
          backArm: { shoulderAngle: 0.45, elbowAngle: 1.25, wristAngle: 0.1 },
          capeSway: 0.6,
          weaponAngleOffset: -0.65,
          weaponGlow: 0.85
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          torsoTilt: -0.12,
          torsoTwist: -0.75,
          headTilt: 0.06,
          frontLeg: { hipAngle: 0.36, kneeAngle: -0.52, ankleAngle: 0.06 },
          backLeg: { hipAngle: -0.55, kneeAngle: -0.48, ankleAngle: 0.1 },
          frontArm: { shoulderAngle: -0.55, elbowAngle: 1.65, wristAngle: -0.45 },
          backArm: { shoulderAngle: 0.55, elbowAngle: 1.3, wristAngle: 0.1 },
          capeSway: 0.8,
          weaponAngleOffset: -0.8,
          weaponGlow: 0.95
        }
      }
    ]
  },

  light_active: {
    id: 'light_active',
    category: 'combat',
    durationTicks: 5,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: 4,
          torsoTilt: 0.3,
          torsoTwist: 0.95,
          headTilt: -0.16,
          frontLeg: { hipAngle: 0.65, kneeAngle: -0.65, ankleAngle: 0.1 },
          backLeg: { hipAngle: -0.72, kneeAngle: -0.22, ankleAngle: -0.1 },
          frontArm: { shoulderAngle: 1.52, elbowAngle: 0.12, wristAngle: 0.0 },
          backArm: { shoulderAngle: -0.85, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: -1.1,
          weaponAngleOffset: 0.12,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'overshoot',
        pose: {
          hipX: 6,
          torsoTilt: 0.34,
          torsoTwist: 1.0,
          headTilt: -0.18,
          frontLeg: { hipAngle: 0.72, kneeAngle: -0.72, ankleAngle: 0.12 },
          backLeg: { hipAngle: -0.78, kneeAngle: -0.18, ankleAngle: -0.12 },
          frontArm: { shoulderAngle: 1.65, elbowAngle: 0.05, wristAngle: 0.08 },
          backArm: { shoulderAngle: -0.95, elbowAngle: 1.05, wristAngle: 0.1 },
          capeSway: -1.25,
          weaponAngleOffset: 0.25,
          weaponGlow: 1.0,
          weaponSmear: 0.6
        }
      }
    ]
  },

  heavy_startup: {
    id: 'heavy_startup',
    category: 'combat',
    durationTicks: 12,
    loop: false,
    interruptible: false,
    blendTicks: 2,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: -4,
          torsoTilt: -0.24,
          torsoTwist: -0.85,
          torsoSquash: 0.92,
          headTilt: 0.14,
          frontLeg: { hipAngle: 0.45, kneeAngle: -0.65, ankleAngle: 0.08 },
          backLeg: { hipAngle: -0.65, kneeAngle: -0.6, ankleAngle: 0.12 },
          frontArm: { shoulderAngle: -1.25, elbowAngle: 1.1, wristAngle: -0.5 },
          backArm: { shoulderAngle: 0.85, elbowAngle: 1.15, wristAngle: 0.1 },
          capeSway: 1.15,
          weaponAngleOffset: -0.9,
          weaponGlow: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: -7,
          torsoTilt: -0.38,
          torsoTwist: -1.0,
          torsoSquash: 0.88,
          headTilt: 0.22,
          frontLeg: { hipAngle: 0.55, kneeAngle: -0.78, ankleAngle: 0.12 },
          backLeg: { hipAngle: -0.72, kneeAngle: -0.72, ankleAngle: 0.15 },
          frontArm: { shoulderAngle: -1.65, elbowAngle: 0.95, wristAngle: -0.65 },
          backArm: { shoulderAngle: 1.05, elbowAngle: 1.0, wristAngle: 0.1 },
          capeSway: 1.4,
          weaponAngleOffset: -1.1,
          weaponGlow: 1.0
        }
      }
    ]
  },

  heavy_active: {
    id: 'heavy_active',
    category: 'combat',
    durationTicks: 8,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: 10,
          torsoTilt: 0.48,
          torsoTwist: 1.0,
          torsoSquash: 1.06,
          headTilt: -0.26,
          frontLeg: { hipAngle: 0.92, kneeAngle: -0.92, ankleAngle: 0.16 },
          backLeg: { hipAngle: -0.95, kneeAngle: -0.15, ankleAngle: -0.2 },
          frontArm: { shoulderAngle: 1.78, elbowAngle: 0.05, wristAngle: 0.18 },
          backArm: { shoulderAngle: -1.25, elbowAngle: 0.85, wristAngle: 0.0 },
          capeSway: -1.5,
          weaponAngleOffset: 0.35,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'overshoot',
        pose: {
          hipX: 12,
          torsoTilt: 0.54,
          torsoTwist: 1.0,
          torsoSquash: 0.96,
          headTilt: -0.28,
          frontLeg: { hipAngle: 0.98, kneeAngle: -0.98, ankleAngle: 0.18 },
          backLeg: { hipAngle: -1.0, kneeAngle: -0.12, ankleAngle: -0.22 },
          frontArm: { shoulderAngle: 1.35, elbowAngle: 0.12, wristAngle: 0.35 },
          backArm: { shoulderAngle: -1.35, elbowAngle: 0.75, wristAngle: 0.0 },
          capeSway: -1.5,
          weaponAngleOffset: 0.55,
          weaponGlow: 1.0,
          weaponSmear: 0.8
        }
      }
    ]
  },

  crouch_light_active: {
    id: 'crouch_light_active',
    category: 'combat',
    durationTicks: 6,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: 6,
          hipY: -16,
          torsoTilt: 0.45,
          torsoTwist: 0.9,
          torsoSquash: 0.85,
          headTilt: -0.28,
          frontLeg: { hipAngle: 1.15, kneeAngle: -0.22, ankleAngle: 0.1 }, // Low sweeping kick / lunge!
          backLeg: { hipAngle: -0.78, kneeAngle: -1.35, ankleAngle: 0.35 },
          frontArm: { shoulderAngle: 1.25, elbowAngle: 0.25, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.95, elbowAngle: 0.95, wristAngle: 0.1 },
          capeSway: -1.0,
          weaponAngleOffset: 0.2,
          weaponGlow: 0.95,
          weaponSmear: 0.9
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: 8,
          hipY: -16,
          torsoTilt: 0.48,
          torsoTwist: 0.95,
          torsoSquash: 0.85,
          headTilt: -0.3,
          frontLeg: { hipAngle: 1.28, kneeAngle: -0.12, ankleAngle: 0.05 },
          backLeg: { hipAngle: -0.82, kneeAngle: -1.4, ankleAngle: 0.35 },
          frontArm: { shoulderAngle: 1.38, elbowAngle: 0.18, wristAngle: 0.15 },
          backArm: { shoulderAngle: -1.05, elbowAngle: 0.9, wristAngle: 0.1 },
          capeSway: -1.1,
          weaponAngleOffset: 0.3,
          weaponGlow: 0.9,
          weaponSmear: 0.5
        }
      }
    ]
  },

  launcher_active: {
    id: 'launcher_active',
    category: 'combat',
    durationTicks: 8,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      // Rising Uppercut / Anti-Air Slash
      {
        t: 0.0,
        pose: {
          hipX: 5,
          hipY: -22,
          torsoTilt: 0.12,
          torsoTwist: -0.4,
          torsoSquash: 0.9,
          headTilt: -0.18,
          frontLeg: { hipAngle: 0.65, kneeAngle: -0.95, ankleAngle: 0.15 },
          backLeg: { hipAngle: -0.65, kneeAngle: -0.85, ankleAngle: 0.15 },
          frontArm: { shoulderAngle: 1.35, elbowAngle: 0.65, wristAngle: -0.2 },
          backArm: { shoulderAngle: -0.75, elbowAngle: 1.1, wristAngle: 0.0 },
          capeSway: 0.4,
          weaponAngleOffset: -0.3,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'overshoot',
        pose: {
          hipX: 8,
          hipY: -34,
          torsoTilt: -0.28,
          torsoTwist: 0.95,
          torsoSquash: 1.12,
          headTilt: -0.25,
          frontLeg: { hipAngle: 0.42, kneeAngle: -0.15, ankleAngle: -0.2 },
          backLeg: { hipAngle: -0.58, kneeAngle: -0.22, ankleAngle: -0.15 },
          frontArm: { shoulderAngle: 2.75, elbowAngle: 0.12, wristAngle: -0.25 },
          backArm: { shoulderAngle: -1.15, elbowAngle: 0.85, wristAngle: 0.0 },
          capeSway: 1.25,
          weaponAngleOffset: -0.35,
          weaponGlow: 1.0,
          weaponSmear: 0.9
        }
      }
    ]
  },

  aerial_active: {
    id: 'aerial_active',
    category: 'combat',
    durationTicks: 8,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -32,
          torsoTilt: 0.42,
          torsoTwist: 0.95,
          headTilt: -0.2,
          frontLeg: { hipAngle: 1.15, kneeAngle: -0.35, ankleAngle: -0.1 },
          backLeg: { hipAngle: -0.45, kneeAngle: -1.15, ankleAngle: -0.15 },
          frontArm: { shoulderAngle: 1.45, elbowAngle: 0.15, wristAngle: 0.25 },
          backArm: { shoulderAngle: -1.25, elbowAngle: 0.85, wristAngle: 0.0 },
          capeSway: -1.35,
          weaponAngleOffset: 0.45,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipY: -32,
          torsoTilt: 0.52,
          torsoTwist: 0.85,
          headTilt: -0.24,
          frontLeg: { hipAngle: 1.25, kneeAngle: -0.18, ankleAngle: -0.15 },
          backLeg: { hipAngle: -0.55, kneeAngle: -1.25, ankleAngle: -0.2 },
          frontArm: { shoulderAngle: 0.95, elbowAngle: 0.25, wristAngle: 0.45 },
          backArm: { shoulderAngle: -1.35, elbowAngle: 0.75, wristAngle: 0.0 },
          capeSway: -1.45,
          weaponAngleOffset: 0.65,
          weaponGlow: 1.0,
          weaponSmear: 0.65
        }
      }
    ]
  },

  aerial_heavy_active: {
    id: 'aerial_heavy_active',
    category: 'combat',
    durationTicks: 9,
    loop: false,
    interruptible: false,
    blendTicks: 1,
    keyframes: [
      // Powerful downward meteor slam / guillotine cleave
      {
        t: 0.0,
        pose: {
          hipY: -34,
          torsoTilt: -0.22,
          torsoTwist: -0.85,
          headTilt: 0.14,
          frontLeg: { hipAngle: 0.85, kneeAngle: -1.1, ankleAngle: -0.1 },
          backLeg: { hipAngle: -0.35, kneeAngle: -0.95, ankleAngle: -0.15 },
          frontArm: { shoulderAngle: 2.55, elbowAngle: 0.25, wristAngle: -0.4 },
          backArm: { shoulderAngle: -1.15, elbowAngle: 0.9, wristAngle: 0.0 },
          capeSway: 1.4,
          weaponAngleOffset: -0.6,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'snap',
        pose: {
          hipY: -30,
          torsoTilt: 0.68,
          torsoTwist: 1.0,
          headTilt: -0.32,
          frontLeg: { hipAngle: 1.35, kneeAngle: -0.15, ankleAngle: -0.15 },
          backLeg: { hipAngle: -0.75, kneeAngle: -0.9, ankleAngle: -0.2 },
          frontArm: { shoulderAngle: 0.65, elbowAngle: 0.12, wristAngle: 0.55 },
          backArm: { shoulderAngle: -1.55, elbowAngle: 0.65, wristAngle: 0.0 },
          capeSway: -1.5,
          weaponAngleOffset: 0.75,
          weaponGlow: 1.0,
          weaponSmear: 0.9
        }
      }
    ]
  },

  special_active: {
    id: 'special_active',
    category: 'special',
    durationTicks: 12,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: 12,
          torsoTilt: 0.56,
          torsoTwist: 1.0,
          torsoSquash: 1.08,
          headTilt: -0.32,
          frontLeg: { hipAngle: 1.0, kneeAngle: -0.95, ankleAngle: 0.18 },
          backLeg: { hipAngle: -1.08, kneeAngle: -0.15, ankleAngle: -0.25 },
          frontArm: { shoulderAngle: 1.65, elbowAngle: 0.05, wristAngle: 0.08 },
          backArm: { shoulderAngle: -1.45, elbowAngle: 0.65, wristAngle: 0.0 },
          capeSway: -1.5,
          weaponAngleOffset: 0.12,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: 14,
          torsoTilt: 0.62,
          torsoTwist: 1.0,
          torsoSquash: 1.02,
          headTilt: -0.34,
          frontLeg: { hipAngle: 1.08, kneeAngle: -1.02, ankleAngle: 0.2 },
          backLeg: { hipAngle: -1.12, kneeAngle: -0.12, ankleAngle: -0.25 },
          frontArm: { shoulderAngle: 1.55, elbowAngle: 0.05, wristAngle: 0.22 },
          backArm: { shoulderAngle: -1.5, elbowAngle: 0.55, wristAngle: 0.0 },
          capeSway: -1.5,
          weaponAngleOffset: 0.28,
          weaponGlow: 1.0,
          weaponSmear: 0.85
        }
      }
    ]
  },

  overdrive_startup: {
    id: 'overdrive_startup',
    category: 'cinematic',
    durationTicks: 14,
    loop: false,
    interruptible: false,
    blendTicks: 2,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -22,
          torsoTilt: -0.35,
          torsoTwist: -1.0,
          torsoSquash: 0.85,
          headTilt: -0.22,
          frontLeg: { hipAngle: 0.78, kneeAngle: -1.15, ankleAngle: 0.2 },
          backLeg: { hipAngle: -0.82, kneeAngle: -0.95, ankleAngle: 0.2 },
          frontArm: { shoulderAngle: 2.35, elbowAngle: 0.45, wristAngle: -0.4 },
          backArm: { shoulderAngle: -1.35, elbowAngle: 0.95, wristAngle: 0.0 },
          capeSway: 1.5,
          weaponAngleOffset: -0.7,
          weaponGlow: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'easeInOut',
        pose: {
          hipY: -20,
          torsoTilt: -0.42,
          torsoTwist: -1.0,
          torsoSquash: 0.82,
          headTilt: -0.26,
          frontLeg: { hipAngle: 0.85, kneeAngle: -1.25, ankleAngle: 0.22 },
          backLeg: { hipAngle: -0.88, kneeAngle: -1.05, ankleAngle: 0.22 },
          frontArm: { shoulderAngle: 2.55, elbowAngle: 0.3, wristAngle: -0.5 },
          backArm: { shoulderAngle: -1.55, elbowAngle: 0.85, wristAngle: 0.0 },
          capeSway: 1.5,
          weaponAngleOffset: -0.85,
          weaponGlow: 1.0
        }
      }
    ]
  },

  attack_recovery: {
    id: 'attack_recovery',
    category: 'combat',
    durationTicks: 12,
    loop: false,
    interruptible: true,
    blendTicks: 3,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: 5,
          torsoTilt: 0.28,
          torsoTwist: 0.65,
          headTilt: -0.12,
          frontLeg: { hipAngle: 0.58, kneeAngle: -0.62, ankleAngle: 0.1 },
          backLeg: { hipAngle: -0.62, kneeAngle: -0.35, ankleAngle: 0.05 },
          frontArm: { shoulderAngle: 1.05, elbowAngle: 0.55, wristAngle: 0.15 },
          backArm: { shoulderAngle: -0.65, elbowAngle: 1.05, wristAngle: 0.1 },
          capeSway: -0.65,
          weaponGlow: 0.7,
          weaponSmear: 0
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: { ...NEUTRAL_POSE }
      }
    ]
  },

  // =========================================================================
  // 5. DEFENSE, DODGE & BURST
  // =========================================================================
  block: {
    id: 'block',
    category: 'defense',
    durationTicks: 12,
    loop: true,
    interruptible: true,
    blendTicks: 2,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: -4,
          torsoTilt: -0.14,
          torsoTwist: 0.4,
          torsoSquash: 0.92,
          headTilt: 0.12,
          frontLeg: { hipAngle: 0.52, kneeAngle: -0.68, ankleAngle: 0.1 },
          backLeg: { hipAngle: -0.62, kneeAngle: -0.58, ankleAngle: 0.12 },
          frontArm: { shoulderAngle: 1.05, elbowAngle: 1.55, wristAngle: 0.2 },
          backArm: { shoulderAngle: 0.75, elbowAngle: 1.45, wristAngle: 0.15 },
          capeSway: 0.65,
          weaponAngleOffset: -0.95,
          weaponGlow: 0.85
        }
      }
    ]
  },

  parry: {
    id: 'parry',
    category: 'defense',
    durationTicks: 8,
    loop: false,
    interruptible: false,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: 4,
          torsoTilt: 0.18,
          torsoTwist: 0.85,
          headTilt: -0.1,
          frontLeg: { hipAngle: 0.55, kneeAngle: -0.58, ankleAngle: 0.08 },
          backLeg: { hipAngle: -0.55, kneeAngle: -0.45, ankleAngle: 0.08 },
          frontArm: { shoulderAngle: 2.05, elbowAngle: 0.45, wristAngle: -0.35 },
          backArm: { shoulderAngle: -0.65, elbowAngle: 1.15, wristAngle: 0.0 },
          capeSway: -0.7,
          weaponAngleOffset: -0.4,
          weaponGlow: 1.0,
          weaponSmear: 0.8
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: 6,
          torsoTilt: 0.22,
          torsoTwist: 0.95,
          headTilt: -0.12,
          frontLeg: { hipAngle: 0.6, kneeAngle: -0.62, ankleAngle: 0.08 },
          backLeg: { hipAngle: -0.6, kneeAngle: -0.42, ankleAngle: 0.08 },
          frontArm: { shoulderAngle: 2.35, elbowAngle: 0.22, wristAngle: -0.45 },
          backArm: { shoulderAngle: -0.85, elbowAngle: 1.05, wristAngle: 0.0 },
          capeSway: -0.95,
          weaponAngleOffset: -0.55,
          weaponGlow: 1.0,
          weaponSmear: 0.4
        }
      }
    ]
  },

  dodge: {
    id: 'dodge',
    category: 'locomotion',
    durationTicks: 14,
    loop: false,
    interruptible: false,
    blendTicks: 2,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -20,
          torsoTilt: 0.65,
          torsoTwist: 0.5,
          torsoSquash: 0.88,
          headTilt: -0.42,
          frontLeg: { hipAngle: 0.95, kneeAngle: -1.1, ankleAngle: 0.15 },
          backLeg: { hipAngle: -1.05, kneeAngle: -0.25, ankleAngle: -0.25 },
          frontArm: { shoulderAngle: -0.95, elbowAngle: 0.75, wristAngle: 0.0 },
          backArm: { shoulderAngle: -1.25, elbowAngle: 0.65, wristAngle: 0.0 },
          capeSway: -1.5,
          weaponGlow: 0.8
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipY: -26,
          torsoTilt: 0.28,
          torsoTwist: 0.25,
          torsoSquash: 0.96,
          headTilt: -0.16,
          frontLeg: { hipAngle: 0.55, kneeAngle: -0.65, ankleAngle: 0.1 },
          backLeg: { hipAngle: -0.55, kneeAngle: -0.55, ankleAngle: 0.1 },
          frontArm: { shoulderAngle: 0.35, elbowAngle: 1.1, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.45, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: -0.8,
          weaponGlow: 0.5
        }
      }
    ]
  },

  burst: {
    id: 'burst',
    category: 'special',
    durationTicks: 18,
    loop: false,
    interruptible: false,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -24,
          torsoTilt: -0.25,
          torsoTwist: 0.0,
          torsoSquash: 0.85,
          headTilt: -0.28,
          frontLeg: { hipAngle: 0.62, kneeAngle: -0.85, ankleAngle: 0.12 },
          backLeg: { hipAngle: -0.62, kneeAngle: -0.85, ankleAngle: 0.12 },
          frontArm: { shoulderAngle: 1.95, elbowAngle: 0.2, wristAngle: 0.0 },
          backArm: { shoulderAngle: -1.95, elbowAngle: 0.2, wristAngle: 0.0 },
          capeSway: 1.5,
          weaponGlow: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: { ...NEUTRAL_POSE }
      }
    ]
  },

  // =========================================================================
  // 6. PHYSICAL HIT REACTIONS, KNOCKDOWN, WAKEUP & VICTORY
  // =========================================================================
  hit_face: {
    id: 'hit_face',
    category: 'reaction',
    durationTicks: 16,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: -6,
          torsoTilt: -0.34,
          torsoTwist: -0.45,
          torsoSquash: 0.95,
          headTilt: -0.55, // Head violently snaps back!
          frontLeg: { hipAngle: 0.45, kneeAngle: -0.48, ankleAngle: 0.08 },
          backLeg: { hipAngle: -0.65, kneeAngle: -0.65, ankleAngle: 0.15 },
          frontArm: { shoulderAngle: 0.85, elbowAngle: 0.65, wristAngle: 0.0 },
          backArm: { shoulderAngle: -0.85, elbowAngle: 0.65, wristAngle: 0.0 },
          capeSway: 1.2
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: -2,
          torsoTilt: -0.12,
          torsoTwist: -0.1,
          headTilt: -0.18,
          frontLeg: { hipAngle: 0.36, kneeAngle: -0.42, ankleAngle: 0.06 },
          backLeg: { hipAngle: -0.45, kneeAngle: -0.42, ankleAngle: 0.08 },
          capeSway: 0.4
        }
      }
    ]
  },

  hit_gut: {
    id: 'hit_gut',
    category: 'reaction',
    durationTicks: 22,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: -8,
          hipY: -24,
          torsoTilt: 0.48, // Folds forward from gut punch!
          torsoTwist: -0.35,
          torsoSquash: 0.78, // Deep abdominal compression
          headTilt: 0.42,
          frontLeg: { hipAngle: 0.55, kneeAngle: -0.85, ankleAngle: 0.14 },
          backLeg: { hipAngle: -0.68, kneeAngle: -0.78, ankleAngle: 0.18 },
          frontArm: { shoulderAngle: 0.35, elbowAngle: 1.55, wristAngle: 0.1 },
          backArm: { shoulderAngle: 0.15, elbowAngle: 1.55, wristAngle: 0.1 },
          capeSway: 1.35
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: -3,
          hipY: -28,
          torsoTilt: 0.18,
          torsoSquash: 0.94,
          headTilt: 0.14,
          capeSway: 0.5
        }
      }
    ]
  },

  hit_low: {
    id: 'hit_low',
    category: 'reaction',
    durationTicks: 16,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipX: -4,
          hipY: -18,
          torsoTilt: 0.32,
          torsoSquash: 0.82,
          headTilt: 0.25,
          frontLeg: { hipAngle: 0.92, kneeAngle: -1.5, ankleAngle: 0.25 },
          backLeg: { hipAngle: -0.65, kneeAngle: -1.2, ankleAngle: 0.3 },
          frontArm: { shoulderAngle: 0.65, elbowAngle: 1.15, wristAngle: 0.1 },
          backArm: { shoulderAngle: -0.55, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: 0.85
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipY: -22,
          torsoTilt: 0.22,
          torsoSquash: 0.9,
          headTilt: 0.08,
          capeSway: 0.3
        }
      }
    ]
  },

  hit_air: {
    id: 'hit_air',
    category: 'reaction',
    durationTicks: 18,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -34,
          pelvisTilt: -0.55,
          torsoTilt: -0.45,
          headTilt: -0.4,
          frontLeg: { hipAngle: 0.85, kneeAngle: -0.55, ankleAngle: -0.2 },
          backLeg: { hipAngle: 0.25, kneeAngle: -0.95, ankleAngle: -0.25 },
          frontArm: { shoulderAngle: 2.15, elbowAngle: 0.45, wristAngle: 0.0 },
          backArm: { shoulderAngle: -1.55, elbowAngle: 0.55, wristAngle: 0.0 },
          capeSway: 1.4
        }
      },
      {
        t: 1.0,
        easing: 'easeInOut',
        pose: {
          hipY: -32,
          pelvisTilt: -0.85,
          torsoTilt: -0.55,
          headTilt: -0.45,
          frontLeg: { hipAngle: 0.95, kneeAngle: -0.4, ankleAngle: -0.25 },
          backLeg: { hipAngle: 0.4, kneeAngle: -0.75, ankleAngle: -0.25 },
          frontArm: { shoulderAngle: 2.35, elbowAngle: 0.3, wristAngle: 0.0 },
          backArm: { shoulderAngle: -1.75, elbowAngle: 0.45, wristAngle: 0.0 },
          capeSway: 1.5
        }
      }
    ]
  },

  knockdown: {
    id: 'knockdown',
    category: 'reaction',
    durationTicks: 28,
    loop: false,
    interruptible: false,
    blendTicks: 2,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -18,
          pelvisTilt: -1.15,
          torsoTilt: -0.25,
          headTilt: -0.25,
          frontLeg: { hipAngle: 0.55, kneeAngle: -0.45, ankleAngle: -0.2 },
          backLeg: { hipAngle: 0.15, kneeAngle: -0.65, ankleAngle: -0.2 },
          frontArm: { shoulderAngle: 1.85, elbowAngle: 0.45, wristAngle: 0.0 },
          backArm: { shoulderAngle: -1.25, elbowAngle: 0.65, wristAngle: 0.0 },
          capeSway: 1.2
        }
      },
      {
        t: 0.45,
        easing: 'easeOut',
        pose: {
          hipY: -7,
          pelvisTilt: -1.48,
          torsoTilt: -0.05,
          headTilt: 0.15,
          frontLeg: { hipAngle: 0.22, kneeAngle: -0.28, ankleAngle: 0.0 },
          backLeg: { hipAngle: -0.05, kneeAngle: -0.18, ankleAngle: 0.0 },
          frontArm: { shoulderAngle: 1.25, elbowAngle: 0.35, wristAngle: 0.0 },
          backArm: { shoulderAngle: -0.45, elbowAngle: 0.45, wristAngle: 0.0 },
          capeSway: 0.3
        }
      },
      {
        t: 1.0,
        pose: {
          hipY: -6,
          pelvisTilt: -1.52,
          torsoTilt: 0.0,
          headTilt: 0.2,
          frontLeg: { hipAngle: 0.18, kneeAngle: -0.25, ankleAngle: 0.0 },
          backLeg: { hipAngle: -0.08, kneeAngle: -0.15, ankleAngle: 0.0 },
          frontArm: { shoulderAngle: 1.15, elbowAngle: 0.45, wristAngle: 0.0 },
          backArm: { shoulderAngle: -0.35, elbowAngle: 0.55, wristAngle: 0.0 },
          capeSway: 0.1
        }
      }
    ]
  },

  wakeup: {
    id: 'wakeup',
    category: 'reaction',
    durationTicks: 12,
    loop: false,
    interruptible: false,
    blendTicks: 2,
    keyframes: [
      {
        t: 0.0,
        pose: {
          hipY: -12,
          pelvisTilt: -0.65,
          torsoTilt: 0.55,
          headTilt: -0.25,
          frontLeg: { hipAngle: 0.95, kneeAngle: -1.45, ankleAngle: 0.25 },
          backLeg: { hipAngle: -0.55, kneeAngle: -1.15, ankleAngle: 0.25 },
          frontArm: { shoulderAngle: 0.85, elbowAngle: 0.45, wristAngle: 0.0 },
          backArm: { shoulderAngle: -0.35, elbowAngle: 0.85, wristAngle: 0.0 },
          capeSway: 0.4
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: { ...NEUTRAL_POSE }
      }
    ]
  },

  victory: {
    id: 'victory',
    category: 'cinematic',
    durationTicks: 60,
    loop: true,
    interruptible: false,
    blendTicks: 6,
    keyframes: [
      {
        t: 0.0,
        pose: {
          torsoTilt: -0.08,
          torsoTwist: 0.35,
          headTilt: -0.12,
          frontLeg: { hipAngle: 0.35, kneeAngle: -0.28, ankleAngle: 0.04 },
          backLeg: { hipAngle: -0.38, kneeAngle: -0.25, ankleAngle: 0.06 },
          frontArm: { shoulderAngle: 2.35, elbowAngle: 0.35, wristAngle: -0.25 },
          backArm: { shoulderAngle: -0.45, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: -0.4,
          weaponAngleOffset: -0.3,
          weaponGlow: 1.0
        }
      },
      {
        t: 0.5,
        easing: 'easeInOut',
        pose: {
          torsoTilt: -0.12,
          torsoTwist: 0.4,
          headTilt: -0.15,
          frontLeg: { hipAngle: 0.35, kneeAngle: -0.28, ankleAngle: 0.04 },
          backLeg: { hipAngle: -0.38, kneeAngle: -0.25, ankleAngle: 0.06 },
          frontArm: { shoulderAngle: 2.48, elbowAngle: 0.25, wristAngle: -0.3 },
          backArm: { shoulderAngle: -0.48, elbowAngle: 1.15, wristAngle: 0.1 },
          capeSway: 0.35,
          weaponAngleOffset: -0.35,
          weaponGlow: 1.0
        }
      },
      {
        t: 1.0,
        pose: {
          torsoTilt: -0.08,
          torsoTwist: 0.35,
          headTilt: -0.12,
          frontLeg: { hipAngle: 0.35, kneeAngle: -0.28, ankleAngle: 0.04 },
          backLeg: { hipAngle: -0.38, kneeAngle: -0.25, ankleAngle: 0.06 },
          frontArm: { shoulderAngle: 2.35, elbowAngle: 0.35, wristAngle: -0.25 },
          backArm: { shoulderAngle: -0.45, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: -0.4,
          weaponAngleOffset: -0.3,
          weaponGlow: 1.0
        }
      }
    ]
  },

  // =========================================================================
  // 7. CHARACTER-SPECIFIC COMBAT CHOREOGRAPHY OVERRIDES
  // =========================================================================
  light_chain_active: {
    id: 'light_chain_active',
    category: 'combat',
    durationTicks: 6,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      // Follow-up high reverse slash / spinning kick
      {
        t: 0.0,
        pose: {
          hipX: 7,
          torsoTilt: -0.14,
          torsoTwist: -0.85,
          headTilt: 0.06,
          frontLeg: { hipAngle: 1.38, kneeAngle: -0.15, ankleAngle: 0.0 }, // High snap kick!
          backLeg: { hipAngle: -0.35, kneeAngle: -0.22, ankleAngle: 0.05 },
          frontArm: { shoulderAngle: 2.1, elbowAngle: 0.2, wristAngle: -0.3 },
          backArm: { shoulderAngle: -1.1, elbowAngle: 0.9, wristAngle: 0.0 },
          capeSway: -1.25,
          weaponAngleOffset: -0.4,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'overshoot',
        pose: {
          hipX: 9,
          torsoTilt: -0.18,
          torsoTwist: -0.95,
          headTilt: 0.08,
          frontLeg: { hipAngle: 1.48, kneeAngle: -0.08, ankleAngle: -0.05 },
          backLeg: { hipAngle: -0.42, kneeAngle: -0.18, ankleAngle: 0.05 },
          frontArm: { shoulderAngle: 2.25, elbowAngle: 0.15, wristAngle: -0.35 },
          backArm: { shoulderAngle: -1.2, elbowAngle: 0.85, wristAngle: 0.0 },
          capeSway: -1.4,
          weaponAngleOffset: -0.5,
          weaponGlow: 0.95,
          weaponSmear: 0.5
        }
      }
    ]
  },

  heavy_active_bastion: {
    id: 'heavy_active_bastion',
    category: 'combat',
    durationTicks: 8,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      // BASTION Colossal Overhand Titan Haymaker / Hammer Fist
      {
        t: 0.0,
        pose: {
          hipX: 9,
          hipY: -24,
          torsoTilt: 0.52,
          torsoTwist: 1.0,
          torsoSquash: 0.9,
          headTilt: -0.22,
          frontLeg: { hipAngle: 0.95, kneeAngle: -1.05, ankleAngle: 0.18 },
          backLeg: { hipAngle: -0.92, kneeAngle: -0.22, ankleAngle: -0.15 },
          frontArm: { shoulderAngle: 1.62, elbowAngle: 0.15, wristAngle: 0.2 },
          backArm: { shoulderAngle: -1.35, elbowAngle: 1.1, wristAngle: 0.1 },
          capeSway: -1.0,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'snap',
        pose: {
          hipX: 12,
          hipY: -20,
          torsoTilt: 0.62,
          torsoTwist: 1.0,
          torsoSquash: 0.84,
          headTilt: -0.25,
          frontLeg: { hipAngle: 1.05, kneeAngle: -1.18, ankleAngle: 0.22 },
          backLeg: { hipAngle: -0.98, kneeAngle: -0.18, ankleAngle: -0.18 },
          frontArm: { shoulderAngle: 0.85, elbowAngle: 0.25, wristAngle: 0.35 },
          backArm: { shoulderAngle: -1.45, elbowAngle: 1.05, wristAngle: 0.1 },
          capeSway: -1.2,
          weaponGlow: 1.0,
          weaponSmear: 0.75
        }
      }
    ]
  },

  special_active_bastion: {
    id: 'special_active_bastion',
    category: 'special',
    durationTicks: 12,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      // BASTION Two-Fist Seismic Ground Slam
      {
        t: 0.0,
        pose: {
          hipX: 6,
          hipY: -18,
          torsoTilt: 0.68,
          torsoTwist: 0.0,
          torsoSquash: 0.82,
          headTilt: -0.3,
          frontLeg: { hipAngle: 0.88, kneeAngle: -1.35, ankleAngle: 0.24 },
          backLeg: { hipAngle: -0.82, kneeAngle: -1.2, ankleAngle: 0.24 },
          frontArm: { shoulderAngle: 0.55, elbowAngle: 0.22, wristAngle: 0.0 },
          backArm: { shoulderAngle: 0.45, elbowAngle: 0.25, wristAngle: 0.0 },
          capeSway: 1.3,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: 8,
          hipY: -16,
          torsoTilt: 0.74,
          torsoTwist: 0.0,
          torsoSquash: 0.78,
          headTilt: -0.32,
          frontLeg: { hipAngle: 0.92, kneeAngle: -1.42, ankleAngle: 0.26 },
          backLeg: { hipAngle: -0.86, kneeAngle: -1.25, ankleAngle: 0.26 },
          frontArm: { shoulderAngle: 0.42, elbowAngle: 0.15, wristAngle: 0.0 },
          backArm: { shoulderAngle: 0.35, elbowAngle: 0.18, wristAngle: 0.0 },
          capeSway: 1.45,
          weaponGlow: 1.0,
          weaponSmear: 0.85
        }
      }
    ]
  },

  heavy_active_phase: {
    id: 'heavy_active_phase',
    category: 'combat',
    durationTicks: 6,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      // PHASE Low Predatory Scissor Twin-Dagger Cross-Slash
      {
        t: 0.0,
        pose: {
          hipX: 11,
          hipY: -22,
          torsoTilt: 0.58,
          torsoTwist: 1.0,
          torsoSquash: 0.9,
          headTilt: -0.36,
          frontLeg: { hipAngle: 1.05, kneeAngle: -1.1, ankleAngle: 0.18 },
          backLeg: { hipAngle: -1.15, kneeAngle: -0.15, ankleAngle: -0.25 },
          frontArm: { shoulderAngle: 1.85, elbowAngle: 0.1, wristAngle: -0.35 },
          backArm: { shoulderAngle: 1.35, elbowAngle: 0.2, wristAngle: -0.45 },
          capeSway: -1.5,
          weaponAngleOffset: -0.2,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'overshoot',
        pose: {
          hipX: 14,
          hipY: -21,
          torsoTilt: 0.64,
          torsoTwist: -0.6,
          torsoSquash: 0.88,
          headTilt: -0.38,
          frontLeg: { hipAngle: 1.12, kneeAngle: -1.15, ankleAngle: 0.2 },
          backLeg: { hipAngle: -1.2, kneeAngle: -0.1, ankleAngle: -0.28 },
          frontArm: { shoulderAngle: 1.1, elbowAngle: 0.25, wristAngle: 0.35 },
          backArm: { shoulderAngle: 1.95, elbowAngle: 0.1, wristAngle: -0.55 },
          capeSway: -1.5,
          weaponAngleOffset: 0.4,
          weaponGlow: 1.0,
          weaponSmear: 0.85
        }
      }
    ]
  },

  light_active_zero: {
    id: 'light_active_zero',
    category: 'combat',
    durationTicks: 4,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      // ZERO Crisp Recoil-Stabilized Quick Rail-Shot
      {
        t: 0.0,
        pose: {
          hipX: -2,
          torsoTilt: -0.06,
          torsoTwist: 0.8,
          headTilt: 0.04,
          frontLeg: { hipAngle: 0.42, kneeAngle: -0.45, ankleAngle: 0.06 },
          backLeg: { hipAngle: -0.52, kneeAngle: -0.38, ankleAngle: 0.1 },
          frontArm: { shoulderAngle: 1.56, elbowAngle: 0.04, wristAngle: 0.0 },
          backArm: { shoulderAngle: 0.95, elbowAngle: 1.1, wristAngle: 0.0 },
          capeSway: 0.4,
          weaponAngleOffset: 0.0,
          weaponGlow: 1.0,
          weaponSmear: 0.85
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: -4,
          torsoTilt: -0.12,
          torsoTwist: 0.75,
          headTilt: 0.08,
          frontLeg: { hipAngle: 0.45, kneeAngle: -0.5, ankleAngle: 0.06 },
          backLeg: { hipAngle: -0.58, kneeAngle: -0.42, ankleAngle: 0.12 },
          frontArm: { shoulderAngle: 1.72, elbowAngle: 0.08, wristAngle: -0.08 },
          backArm: { shoulderAngle: 0.85, elbowAngle: 1.15, wristAngle: 0.0 },
          capeSway: 0.65,
          weaponAngleOffset: -0.05,
          weaponGlow: 0.9,
          weaponSmear: 0.35
        }
      }
    ]
  },

  special_active_zero: {
    id: 'special_active_zero',
    category: 'special',
    durationTicks: 15,
    loop: false,
    interruptible: true,
    blendTicks: 1,
    keyframes: [
      // ZERO Braced Two-Hand Full-Power Quantum Railgun Discharge
      {
        t: 0.0,
        pose: {
          hipX: -6,
          hipY: -22,
          torsoTilt: -0.18,
          torsoTwist: 0.9,
          torsoSquash: 0.9,
          headTilt: 0.14,
          frontLeg: { hipAngle: 0.72, kneeAngle: -0.92, ankleAngle: 0.14 },
          backLeg: { hipAngle: -0.88, kneeAngle: -0.55, ankleAngle: 0.18 },
          frontArm: { shoulderAngle: 1.56, elbowAngle: 0.02, wristAngle: 0.0 },
          backArm: { shoulderAngle: 1.25, elbowAngle: 0.65, wristAngle: 0.0 },
          capeSway: 1.4,
          weaponAngleOffset: 0.0,
          weaponGlow: 1.0,
          weaponSmear: 1.0
        }
      },
      {
        t: 1.0,
        easing: 'easeOut',
        pose: {
          hipX: -10,
          hipY: -21,
          torsoTilt: -0.26,
          torsoTwist: 0.85,
          torsoSquash: 0.86,
          headTilt: 0.2,
          frontLeg: { hipAngle: 0.78, kneeAngle: -1.0, ankleAngle: 0.16 },
          backLeg: { hipAngle: -0.95, kneeAngle: -0.62, ankleAngle: 0.2 },
          frontArm: { shoulderAngle: 1.65, elbowAngle: 0.04, wristAngle: -0.04 },
          backArm: { shoulderAngle: 1.2, elbowAngle: 0.72, wristAngle: 0.0 },
          capeSway: 1.5,
          weaponAngleOffset: -0.04,
          weaponGlow: 1.0,
          weaponSmear: 0.7
        }
      }
    ]
  }
};
