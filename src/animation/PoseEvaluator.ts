import {
  AnimationClip,
  ArmPose,
  CharacterProportions,
  EasingType,
  LegPose,
  NEUTRAL_POSE,
  SkeletalPose,
  SolvedSkeleton,
  Vec2
} from './SkeletonTypes';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function applyEasing(t: number, easing: EasingType = 'easeInOut'): number {
  const x = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return x;
    case 'easeOut':
      return 1 - Math.pow(1 - x, 3);
    case 'easeIn':
      return x * x * x;
    case 'easeInOut':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'overshoot': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    case 'snap':
      return x < 0.25 ? x * 4 : 1;
  }
}

export function resolveFullPose(partial?: Partial<SkeletalPose>, base: SkeletalPose = NEUTRAL_POSE): SkeletalPose {
  if (!partial) {
    return clonePose(base);
  }
  return {
    hipX: partial.hipX ?? base.hipX,
    hipY: partial.hipY ?? base.hipY,
    pelvisTilt: partial.pelvisTilt ?? base.pelvisTilt,
    torsoTilt: partial.torsoTilt ?? base.torsoTilt,
    torsoTwist: partial.torsoTwist ?? base.torsoTwist,
    torsoSquash: partial.torsoSquash ?? base.torsoSquash,
    headTilt: partial.headTilt ?? base.headTilt,
    headBob: partial.headBob ?? base.headBob,
    frontArm: partial.frontArm ? { ...partial.frontArm } : { ...base.frontArm },
    backArm: partial.backArm ? { ...partial.backArm } : { ...base.backArm },
    frontLeg: partial.frontLeg ? { ...partial.frontLeg } : { ...base.frontLeg },
    backLeg: partial.backLeg ? { ...partial.backLeg } : { ...base.backLeg },
    capeSway: partial.capeSway ?? base.capeSway,
    weaponAngleOffset: partial.weaponAngleOffset ?? base.weaponAngleOffset,
    weaponGlow: partial.weaponGlow ?? base.weaponGlow,
    weaponSmear: partial.weaponSmear ?? base.weaponSmear
  };
}

export function clonePose(pose: SkeletalPose): SkeletalPose {
  return {
    ...pose,
    frontArm: { ...pose.frontArm },
    backArm: { ...pose.backArm },
    frontLeg: { ...pose.frontLeg },
    backLeg: { ...pose.backLeg }
  };
}

function blendArm(a: ArmPose, b: ArmPose, t: number): ArmPose {
  return {
    shoulderAngle: lerp(a.shoulderAngle, b.shoulderAngle, t),
    elbowAngle: lerp(a.elbowAngle, b.elbowAngle, t),
    wristAngle: lerp(a.wristAngle, b.wristAngle, t)
  };
}

function blendLeg(a: LegPose, b: LegPose, t: number): LegPose {
  return {
    hipAngle: lerp(a.hipAngle, b.hipAngle, t),
    kneeAngle: lerp(a.kneeAngle, b.kneeAngle, t),
    ankleAngle: lerp(a.ankleAngle, b.ankleAngle, t)
  };
}

export function blendPose(a: SkeletalPose, b: SkeletalPose, t: number): SkeletalPose {
  const k = Math.max(0, Math.min(1, t));
  return {
    hipX: lerp(a.hipX, b.hipX, k),
    hipY: lerp(a.hipY, b.hipY, k),
    pelvisTilt: lerp(a.pelvisTilt, b.pelvisTilt, k),
    torsoTilt: lerp(a.torsoTilt, b.torsoTilt, k),
    torsoTwist: lerp(a.torsoTwist, b.torsoTwist, k),
    torsoSquash: lerp(a.torsoSquash, b.torsoSquash, k),
    headTilt: lerp(a.headTilt, b.headTilt, k),
    headBob: lerp(a.headBob, b.headBob, k),
    frontArm: blendArm(a.frontArm, b.frontArm, k),
    backArm: blendArm(a.backArm, b.backArm, k),
    frontLeg: blendLeg(a.frontLeg, b.frontLeg, k),
    backLeg: blendLeg(a.backLeg, b.backLeg, k),
    capeSway: lerp(a.capeSway, b.capeSway, k),
    weaponAngleOffset: lerp(a.weaponAngleOffset, b.weaponAngleOffset, k),
    weaponGlow: lerp(a.weaponGlow, b.weaponGlow, k),
    weaponSmear: lerp(a.weaponSmear, b.weaponSmear, k)
  };
}

export function sampleClip(clip: AnimationClip, normalizedTime: number, basePose: SkeletalPose = NEUTRAL_POSE): SkeletalPose {
  const frames = clip.keyframes;
  if (frames.length === 0) return clonePose(basePose);
  if (frames.length === 1) return resolveFullPose(frames[0].pose, basePose);

  const t = clip.loop
    ? ((normalizedTime % 1) + 1) % 1
    : Math.max(0, Math.min(1, normalizedTime));

  let prev = frames[0];
  let next = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i++) {
    if (t >= frames[i].t && t <= frames[i + 1].t) {
      prev = frames[i];
      next = frames[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, next.t - prev.t);
  const localT = (t - prev.t) / span;
  const eased = applyEasing(localT, next.easing ?? 'easeInOut');

  const pA = resolveFullPose(prev.pose, basePose);
  const pB = resolveFullPose(next.pose, basePose);
  return blendPose(pA, pB, eased);
}

/**
 * Forward Kinematics Solver:
 * Converts hierarchical joint angles into exact pixel-space joint coordinates.
 * Automatically anchors grounded characters so the lowest foot sits cleanly on y = 0.
 */
export function solveSkeleton(
  pose: SkeletalPose,
  props: CharacterProportions,
  groundClamp: boolean = true
): SolvedSkeleton {
  const torsoLen = props.torsoLength * pose.torsoSquash;
  const torsoAngle = pose.pelvisTilt + pose.torsoTilt;

  // Pelvis origin
  let pelvis: Vec2 = { x: pose.hipX, y: pose.hipY };

  // Helper: limb angle 0 = straight down (+Y), +angle = forward (+X), -angle = backward (-X)
  const limbVec = (angle: number, len: number): Vec2 => ({
    x: Math.sin(angle) * len,
    y: Math.cos(angle) * len
  });

  // Legs (from pelvis)
  const hipSpread = props.torsoWidth * 0.22;
  const solveLeg = (leg: LegPose, offsetX: number) => {
    const hip: Vec2 = { x: pelvis.x + offsetX, y: pelvis.y };
    const thighAngle = pose.pelvisTilt + leg.hipAngle;
    const thighDelta = limbVec(thighAngle, props.thighLen);
    const knee: Vec2 = { x: hip.x + thighDelta.x, y: hip.y + thighDelta.y };

    const shinAngle = thighAngle + leg.kneeAngle;
    const shinDelta = limbVec(shinAngle, props.shinLen);
    const ankle: Vec2 = { x: knee.x + shinDelta.x, y: knee.y + shinDelta.y };

    const footAngle = Math.PI / 2 - leg.ankleAngle;
    const footTip: Vec2 = {
      x: ankle.x + Math.sin(footAngle) * props.footLength,
      y: ankle.y + Math.cos(footAngle) * props.footLength * 0.35
    };
    return { hip, knee, ankle, footTip };
  };

  let frontLeg = solveLeg(pose.frontLeg, hipSpread);
  let backLeg = solveLeg(pose.backLeg, -hipSpread);

  // Ground Foot Clamping: when grounded, shift entire skeleton vertically so the lowest foot
  // touches y = 0 (deck plane) cleanly — eliminates floating AND sinking!
  if (groundClamp) {
    const lowestY = Math.max(
      frontLeg.ankle.y + 3,
      frontLeg.footTip.y + 2,
      backLeg.ankle.y + 3,
      backLeg.footTip.y + 2
    );
    const yShift = -lowestY;
    pelvis = { x: pelvis.x, y: pelvis.y + yShift };
    frontLeg = {
      hip: { x: frontLeg.hip.x, y: frontLeg.hip.y + yShift },
      knee: { x: frontLeg.knee.x, y: frontLeg.knee.y + yShift },
      ankle: { x: frontLeg.ankle.x, y: frontLeg.ankle.y + yShift },
      footTip: { x: frontLeg.footTip.x, y: frontLeg.footTip.y + yShift }
    };
    backLeg = {
      hip: { x: backLeg.hip.x, y: backLeg.hip.y + yShift },
      knee: { x: backLeg.knee.x, y: backLeg.knee.y + yShift },
      ankle: { x: backLeg.ankle.x, y: backLeg.ankle.y + yShift },
      footTip: { x: backLeg.footTip.x, y: backLeg.footTip.y + yShift }
    };
  }

  // Spine -> Chest -> Neck -> Head (going UP from pelvis: -Y when torsoAngle = 0)
  const chest: Vec2 = {
    x: pelvis.x + Math.sin(torsoAngle) * (torsoLen * 0.72),
    y: pelvis.y - Math.cos(torsoAngle) * (torsoLen * 0.72)
  };
  const neck: Vec2 = {
    x: pelvis.x + Math.sin(torsoAngle) * torsoLen,
    y: pelvis.y - Math.cos(torsoAngle) * torsoLen
  };
  const headAngle = torsoAngle + pose.headTilt;
  const head: Vec2 = {
    x: neck.x + Math.sin(headAngle) * (props.headRadius + 2),
    y: neck.y - Math.cos(headAngle) * (props.headRadius + 2) + pose.headBob
  };

  // Shoulders displaced by torsoTwist for genuine 2.5D punch/slash body rotation!
  const twistOffset = pose.torsoTwist * props.shoulderWidth;
  const frontShoulder: Vec2 = { x: chest.x + twistOffset, y: chest.y - 2 };
  const backShoulder: Vec2 = { x: chest.x - twistOffset, y: chest.y - 1 };

  const solveArm = (shoulder: Vec2, arm: ArmPose) => {
    const upperAngle = torsoAngle + arm.shoulderAngle;
    const upperDelta = limbVec(upperAngle, props.upperArmLen);
    const elbow: Vec2 = { x: shoulder.x + upperDelta.x, y: shoulder.y + upperDelta.y };

    const foreAngle = upperAngle + arm.elbowAngle;
    const foreDelta = limbVec(foreAngle, props.forearmLen);
    const hand: Vec2 = { x: elbow.x + foreDelta.x, y: elbow.y + foreDelta.y };

    const handAngle = foreAngle + arm.wristAngle;
    return { elbow, hand, handAngle };
  };

  const frontArm = solveArm(frontShoulder, pose.frontArm);
  const backArm = solveArm(backShoulder, pose.backArm);

  // Weapon anchored directly to frontHand
  const weaponAngle = frontArm.handAngle + pose.weaponAngleOffset;
  const weaponBase: Vec2 = { x: frontArm.hand.x, y: frontArm.hand.y };
  const weaponTip: Vec2 = {
    x: weaponBase.x + Math.sin(weaponAngle) * props.weaponLength,
    y: weaponBase.y + Math.cos(weaponAngle) * props.weaponLength
  };

  return {
    pelvis,
    chest,
    neck,
    head,
    headAngle,
    torsoAngle,
    frontShoulder,
    frontElbow: frontArm.elbow,
    frontHand: frontArm.hand,
    frontHandAngle: frontArm.handAngle,
    backShoulder,
    backElbow: backArm.elbow,
    backHand: backArm.hand,
    backHandAngle: backArm.handAngle,
    frontHip: frontLeg.hip,
    frontKnee: frontLeg.knee,
    frontAnkle: frontLeg.ankle,
    frontFootTip: frontLeg.footTip,
    backHip: backLeg.hip,
    backKnee: backLeg.knee,
    backAnkle: backLeg.ankle,
    backFootTip: backLeg.footTip,
    weaponBase,
    weaponTip,
    pose
  };
}
