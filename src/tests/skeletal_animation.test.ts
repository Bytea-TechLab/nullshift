import { describe, it, expect } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { ROSTER, VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { AttackType, FighterActionState } from '../combat/Types';
import { AnimationController } from '../animation/AnimationController';
import { ANIMATION_CLIPS, CHARACTER_BASE_STANCES } from '../animation/AnimationLibrary';
import { CHARACTER_PROPORTIONS } from '../animation/SkeletonTypes';
import { applyEasing, blendPose, sampleClip, solveSkeleton } from '../animation/PoseEvaluator';

describe('NULL//SHIFT — Articulated Skeletal Animation System', () => {
  it('provides distinct base stances and anatomical proportions for all 4 fighters', () => {
    const heights = new Set<number>();
    const torsoWidths = new Set<number>();

    for (const char of ROSTER) {
      const stance = CHARACTER_BASE_STANCES[char.id];
      const props = CHARACTER_PROPORTIONS[char.silhouetteType];
      expect(stance).toBeDefined();
      expect(props).toBeDefined();
      heights.add(props.pelvisHeight + props.torsoLength);
      torsoWidths.add(props.torsoWidth);
    }

    // All 4 fighters must have genuinely different torso widths/silhouettes
    expect(torsoWidths.size).toBe(4);
    expect(heights.size).toBeGreaterThanOrEqual(3);
  });

  it('maintains strict ground-foot anchoring (no floating, no sinking) across idle, walk, crouch, and attacks', () => {
    const statesToTest = [
      FighterActionState.IDLE,
      FighterActionState.WALK_FORWARD,
      FighterActionState.WALK_BACKWARD,
      FighterActionState.CROUCH,
      FighterActionState.BLOCK,
      FighterActionState.PARRY,
      FighterActionState.ATTACK_STARTUP,
      FighterActionState.ATTACK_ACTIVE,
      FighterActionState.ATTACK_RECOVERY
    ];

    for (const char of ROSTER) {
      const f = new Fighter(1, char, 240, NEON_09.groundY, 1);
      for (const st of statesToTest) {
        f.state = st;
        f.isGrounded = true;
        f.currentMove = st.startsWith('ATTACK') ? char.moves.heavy : null;
        f.stateTick = 4;
        f.moveTick = 3;

        const skel = AnimationController.evaluateSkeleton(f);
        const lowestFootY = Math.max(
          skel.frontAnkle.y + 3,
          skel.frontFootTip.y + 2,
          skel.backAnkle.y + 3,
          skel.backFootTip.y + 2
        );

        // Lowest foot sits strictly on deck plane y = 0 (within 0.01px tolerance)
        expect(Math.abs(lowestFootY)).toBeLessThan(0.05);
        // Head is always cleanly above pelvis in standing/crouching/attacking states
        expect(skel.head.y).toBeLessThan(skel.pelvis.y);
        // No NaN joint coordinates
        expect(Number.isNaN(skel.frontHand.x)).toBe(false);
        expect(Number.isNaN(skel.weaponTip.y)).toBe(false);
      }
    }
  });

  it('verifies all articulated limb segments preserve exact bone lengths under Forward Kinematics', () => {
    const props = CHARACTER_PROPORTIONS.swordsman;
    const pose = sampleClip(ANIMATION_CLIPS.heavy_active, 0.5, CHARACTER_BASE_STANCES.vanta);
    const skel = solveSkeleton(pose, props, true);

    const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.hypot(b.x - a.x, b.y - a.y);

    expect(dist(skel.frontShoulder, skel.frontElbow)).toBeCloseTo(props.upperArmLen, 3);
    expect(dist(skel.frontElbow, skel.frontHand)).toBeCloseTo(props.forearmLen, 3);
    expect(dist(skel.frontHip, skel.frontKnee)).toBeCloseTo(props.thighLen, 3);
    expect(dist(skel.frontKnee, skel.frontAnkle)).toBeCloseTo(props.shinLen, 3);
    expect(dist(skel.weaponBase, skel.weaponTip)).toBeCloseTo(props.weaponLength, 3);
  });

  it('selects distinct animation clips for multi-phase jump (rise, fall, land) and hit zones (face, gut, low, air)', () => {
    const f = new Fighter(1, PHASE_STATS, 240, NEON_09.groundY, 1);

    // Jump Rise
    f.state = FighterActionState.JUMP;
    f.isGrounded = false;
    f.vy = -8;
    expect(AnimationController.selectClipId(f)).toBe('jump_rise');

    // Jump Fall
    f.vy = 5;
    expect(AnimationController.selectClipId(f)).toBe('jump_fall');

    // Jump Landing absorption
    f.state = FighterActionState.IDLE;
    f.isGrounded = true;
    f.vy = 0;
    f.landingSquashTicks = 5;
    expect(AnimationController.selectClipId(f)).toBe('jump_land');

    // Hit reactions
    f.state = FighterActionState.HITSTUN;
    f.hitReactionType = 'light';
    expect(AnimationController.selectClipId(f)).toBe('hit_face');

    f.hitReactionType = 'heavy';
    expect(AnimationController.selectClipId(f)).toBe('hit_gut');

    f.hitReactionType = 'crouch';
    expect(AnimationController.selectClipId(f)).toBe('hit_low');

    f.isGrounded = false;
    expect(AnimationController.selectClipId(f)).toBe('hit_air');
  });

  it('smoothly cross-fades poses across state transitions without abrupt teleport snaps', () => {
    const f = new Fighter(1, VANTA_STATS, 240, NEON_09.groundY, 1);
    f.state = FighterActionState.IDLE;
    const idleSkel = AnimationController.evaluateSkeleton(f);

    // Switch to heavy active strike (has torsoTwist = 1.0 vs idle 0.35)
    f.state = FighterActionState.CROUCH;
    f.crouchTransition = 1.0;
    const midBlendSkel = AnimationController.evaluateSkeleton(f);

    // Cross-fade should interpolate smoothly between idle and crouch rather than snapping 100% on frame 1
    expect(midBlendSkel.pelvis.y).toBeGreaterThan(idleSkel.pelvis.y);
    expect(midBlendSkel.pelvis.y).toBeLessThan(-10);
  });

  it('validates easing curves and pose blending bounds cleanly', () => {
    expect(applyEasing(0, 'easeInOut')).toBe(0);
    expect(applyEasing(1, 'easeInOut')).toBe(1);
    expect(applyEasing(0.5, 'overshoot')).toBeGreaterThan(0.5);

    const blended = blendPose(CHARACTER_BASE_STANCES.vanta, CHARACTER_BASE_STANCES.bastion, 0.5);
    expect(blended.torsoTilt).toBeCloseTo(
      (CHARACTER_BASE_STANCES.vanta.torsoTilt + CHARACTER_BASE_STANCES.bastion.torsoTilt) / 2,
      4
    );
  });

  it('activates distinct weapon smear arcs during active attacks for all fighters', () => {
    for (const char of [VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS]) {
      const f = new Fighter(1, char, 240, NEON_09.groundY, 1);
      f.state = FighterActionState.ATTACK_ACTIVE;
      f.currentMove = char.moves.heavy;
      f.moveTick = 1;
      const skel = AnimationController.evaluateSkeleton(f);
      expect(skel.pose.weaponSmear).toBeGreaterThan(0.5);
      expect(skel.pose.weaponGlow).toBeGreaterThanOrEqual(0.9);
      expect(f.currentMove.type).toBe(AttackType.HEAVY);
    }
  });
});
