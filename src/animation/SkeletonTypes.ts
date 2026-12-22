export type EasingType = 'linear' | 'easeOut' | 'easeIn' | 'easeInOut' | 'overshoot' | 'snap';

export interface Vec2 {
  x: number;
  y: number;
}

export interface ArmPose {
  shoulderAngle: number; // radians from downward vertical (+ forward, - backward)
  elbowAngle: number;    // radians bend (+ flexes forearm forward/up)
  wristAngle: number;    // radians weapon/hand angle
}

export interface LegPose {
  hipAngle: number;      // radians from downward vertical (+ forward, - backward)
  kneeAngle: number;     // radians bend (- flexes shin backward like human knee)
  ankleAngle: number;    // radians foot pitch
}

export interface SkeletalPose {
  // Pelvis / Center of Gravity (local fighter coords, ground = 0, up = negative)
  hipX: number;
  hipY: number;
  pelvisTilt: number;

  // Spine & Torso
  torsoTilt: number;     // + leans forward, - leans back
  torsoTwist: number;    // -1 (back shoulder forward) to +1 (front shoulder forward)
  torsoSquash: number;   // 1.0 normal, <1 compressed, >1 stretched

  // Head (relative to neck)
  headTilt: number;
  headBob: number;

  // Articulated Limbs
  frontArm: ArmPose;
  backArm: ArmPose;
  frontLeg: LegPose;
  backLeg: LegPose;

  // Secondary Motion & Combat Expressiveness
  capeSway: number;      // -1.5 to +1.5 cloth/scarf trail
  weaponAngleOffset: number;
  weaponGlow: number;    // 0..1 intensity
  weaponSmear: number;   // 0..1 active slash smear arc
}

export interface PoseKeyframe {
  t: number;             // normalized 0.0 .. 1.0
  pose: Partial<SkeletalPose>;
  easing?: EasingType;
}

export interface AnimationEvent {
  t: number;
  name: string;
}

export interface AnimationClip {
  id: string;
  category: 'locomotion' | 'jump' | 'combat' | 'defense' | 'reaction' | 'special' | 'cinematic';
  durationTicks: number;
  loop: boolean;
  interruptible: boolean;
  blendTicks: number;
  keyframes: PoseKeyframe[];
  events?: AnimationEvent[];
}

export interface CharacterProportions {
  pelvisHeight: number;
  torsoLength: number;
  torsoWidth: number;
  shoulderWidth: number;
  headRadius: number;
  upperArmLen: number;
  forearmLen: number;
  armThickness: number;
  thighLen: number;
  shinLen: number;
  legThickness: number;
  footLength: number;
  weaponLength: number;
}

export interface SolvedSkeleton {
  pelvis: Vec2;
  chest: Vec2;
  neck: Vec2;
  head: Vec2;
  headAngle: number;
  torsoAngle: number;

  frontShoulder: Vec2;
  frontElbow: Vec2;
  frontHand: Vec2;
  frontHandAngle: number;

  backShoulder: Vec2;
  backElbow: Vec2;
  backHand: Vec2;
  backHandAngle: number;

  frontHip: Vec2;
  frontKnee: Vec2;
  frontAnkle: Vec2;
  frontFootTip: Vec2;

  backHip: Vec2;
  backKnee: Vec2;
  backAnkle: Vec2;
  backFootTip: Vec2;

  weaponBase: Vec2;
  weaponTip: Vec2;

  pose: SkeletalPose;
}

export const NEUTRAL_POSE: SkeletalPose = {
  hipX: 0,
  hipY: -30,
  pelvisTilt: 0,
  torsoTilt: 0.08,
  torsoTwist: 0.2,
  torsoSquash: 1.0,
  headTilt: -0.04,
  headBob: 0,
  frontArm: { shoulderAngle: 0.45, elbowAngle: 1.05, wristAngle: 0.2 },
  backArm: { shoulderAngle: -0.35, elbowAngle: 1.15, wristAngle: 0.1 },
  frontLeg: { hipAngle: 0.34, kneeAngle: -0.38, ankleAngle: 0.04 },
  backLeg: { hipAngle: -0.36, kneeAngle: -0.34, ankleAngle: 0.08 },
  capeSway: 0.1,
  weaponAngleOffset: 0,
  weaponGlow: 0.4,
  weaponSmear: 0
};

export const CHARACTER_PROPORTIONS: Record<'swordsman' | 'heavy' | 'assassin' | 'blaster', CharacterProportions> = {
  swordsman: {
    pelvisHeight: 31,
    torsoLength: 23,
    torsoWidth: 13,
    shoulderWidth: 7,
    headRadius: 6.5,
    upperArmLen: 12,
    forearmLen: 12,
    armThickness: 4.5,
    thighLen: 16,
    shinLen: 16,
    legThickness: 5.5,
    footLength: 9,
    weaponLength: 36
  },
  heavy: {
    pelvisHeight: 30,
    torsoLength: 26,
    torsoWidth: 20,
    shoulderWidth: 11,
    headRadius: 6.5,
    upperArmLen: 14,
    forearmLen: 14,
    armThickness: 7.5,
    thighLen: 16,
    shinLen: 16,
    legThickness: 7.5,
    footLength: 11,
    weaponLength: 16
  },
  assassin: {
    pelvisHeight: 28,
    torsoLength: 20,
    torsoWidth: 11,
    shoulderWidth: 6,
    headRadius: 6,
    upperArmLen: 11,
    forearmLen: 11,
    armThickness: 4,
    thighLen: 15,
    shinLen: 15,
    legThickness: 4.8,
    footLength: 8,
    weaponLength: 22
  },
  blaster: {
    pelvisHeight: 30,
    torsoLength: 22,
    torsoWidth: 14,
    shoulderWidth: 8,
    headRadius: 6.2,
    upperArmLen: 12,
    forearmLen: 13,
    armThickness: 5,
    thighLen: 15.5,
    shinLen: 15.5,
    legThickness: 5.5,
    footLength: 9,
    weaponLength: 24
  }
};
