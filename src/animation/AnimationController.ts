import { Fighter } from '../combat/Fighter';
import { AttackType, FighterActionState } from '../combat/Types';
import { ANIMATION_CLIPS, CHARACTER_BASE_STANCES } from './AnimationLibrary';
import { CHARACTER_PROPORTIONS, NEUTRAL_POSE, SkeletalPose, SolvedSkeleton } from './SkeletonTypes';
import { blendPose, clonePose, sampleClip, solveSkeleton } from './PoseEvaluator';

interface FighterAnimRuntime {
  lastClipId: string;
  blendFromPose: SkeletalPose;
  currentPose: SkeletalPose;
  blendProgress: number;
  blendDuration: number;
}

const runtimeMap = new WeakMap<Fighter, FighterAnimRuntime>();

export class AnimationController {
  public static selectClipId(fighter: Fighter): string {
    const state = fighter.state;
    const move = fighter.currentMove;

    if (state === FighterActionState.KNOCKOUT || state === FighterActionState.KNOCKDOWN) {
      return 'knockdown';
    }
    if (state === FighterActionState.WAKEUP) {
      return 'wakeup';
    }
    if (state === FighterActionState.VICTORY) {
      return 'victory';
    }
    if (state === FighterActionState.HITSTUN) {
      if (!fighter.isGrounded || fighter.hitReactionType === 'air') return 'hit_air';
      if (fighter.hitReactionType === 'heavy') return 'hit_gut';
      if (fighter.hitReactionType === 'crouch') return 'hit_low';
      return 'hit_face';
    }
    if (state === FighterActionState.BURST) return 'burst';
    if (state === FighterActionState.DODGE) return 'dodge';
    if (state === FighterActionState.PARRY) return 'parry';
    if (state === FighterActionState.BLOCK || fighter.isBlocking) return 'block';

    if (state === FighterActionState.ATTACK_STARTUP) {
      if (move?.type === AttackType.ULTIMATE) return 'overdrive_startup';
      if (move?.type === AttackType.HEAVY || move?.type === AttackType.CROUCH_HEAVY || move?.type === AttackType.SPECIAL) {
        return 'heavy_startup';
      }
      return 'light_startup';
    }

    if (state === FighterActionState.ATTACK_ACTIVE) {
      if (move?.type === AttackType.ULTIMATE || move?.type === AttackType.SPECIAL) {
        return this.resolveCharacterClip('special_active', fighter.stats.id);
      }
      if (move?.type === AttackType.CROUCH_HEAVY) return 'launcher_active';
      if (move?.type === AttackType.CROUCH_LIGHT) return 'crouch_light_active';
      if (move?.type === AttackType.OVERHEAD || move?.type === AttackType.AERIAL_HEAVY || move?.type === AttackType.AERIAL_DOWN) {
        return 'aerial_heavy_active';
      }
      if (move?.type === AttackType.AERIAL) return 'aerial_active';
      if (move?.type === AttackType.THROW) return 'light_active';
      if (move?.type === AttackType.HEAVY) {
        return this.resolveCharacterClip('heavy_active', fighter.stats.id);
      }
      if (fighter.attackChainStep >= 1) return 'light_chain_active';
      return this.resolveCharacterClip('light_active', fighter.stats.id);
    }

    if (state === FighterActionState.ATTACK_RECOVERY) {
      return 'attack_recovery';
    }

    if (state === FighterActionState.JUMP || !fighter.isGrounded) {
      return fighter.vy < 1.2 ? 'jump_rise' : 'jump_fall';
    }

    if (fighter.landingSquashTicks > 0 && state === FighterActionState.IDLE) {
      return 'jump_land';
    }

    if (state === FighterActionState.CROUCH || fighter.crouchTransition > 0.5) {
      return 'crouch';
    }
    if (state === FighterActionState.WALK_FORWARD) return 'walk_forward';
    if (state === FighterActionState.WALK_BACKWARD) return 'walk_backward';

    return 'idle';
  }

  private static resolveCharacterClip(baseId: string, fighterId: string): string {
    const specific = `${baseId}_${fighterId}`;
    return ANIMATION_CLIPS[specific] ? specific : baseId;
  }

  public static evaluateSkeleton(fighter: Fighter): SolvedSkeleton {
    const props = CHARACTER_PROPORTIONS[fighter.stats.silhouetteType];
    const baseStance = CHARACTER_BASE_STANCES[fighter.stats.id] ?? NEUTRAL_POSE;
    const clipId = this.selectClipId(fighter);
    const clip = ANIMATION_CLIPS[clipId] ?? ANIMATION_CLIPS.idle;

    // Compute normalized playback time synchronized with combat frame data
    let normT = 0;
    if (
      fighter.state === FighterActionState.ATTACK_STARTUP &&
      fighter.currentMove
    ) {
      normT = fighter.moveTick / Math.max(1, fighter.currentMove.startupTicks);
    } else if (
      fighter.state === FighterActionState.ATTACK_ACTIVE &&
      fighter.currentMove
    ) {
      normT = fighter.moveTick / Math.max(1, fighter.currentMove.activeTicks);
    } else if (
      fighter.state === FighterActionState.ATTACK_RECOVERY &&
      fighter.currentMove
    ) {
      normT = fighter.moveTick / Math.max(1, fighter.currentMove.recoveryTicks);
    } else if (clipId === 'jump_land') {
      normT = 1.0 - fighter.landingSquashTicks / 6;
    } else {
      normT = fighter.stateTick / Math.max(1, clip.durationTicks);
    }

    const targetPose = sampleClip(clip, normT, baseStance);

    // Smooth cross-fade blending across clip transitions
    let runtime = runtimeMap.get(fighter);
    if (!runtime) {
      runtime = {
        lastClipId: clipId,
        blendFromPose: clonePose(targetPose),
        currentPose: clonePose(targetPose),
        blendProgress: 1,
        blendDuration: 1
      };
      runtimeMap.set(fighter, runtime);
    }

    if (runtime.lastClipId !== clipId) {
      runtime.blendFromPose = clonePose(runtime.currentPose);
      runtime.lastClipId = clipId;
      runtime.blendDuration = Math.max(1, clip.blendTicks);
      runtime.blendProgress = 0;
    }

    let finalPose: SkeletalPose;
    if (runtime.blendProgress < runtime.blendDuration) {
      runtime.blendProgress++;
      const alpha = runtime.blendProgress / runtime.blendDuration;
      finalPose = blendPose(runtime.blendFromPose, targetPose, alpha);
    } else {
      finalPose = targetPose;
    }

    runtime.currentPose = clonePose(finalPose);

    const shouldGroundClamp =
      fighter.isGrounded &&
      fighter.state !== FighterActionState.KNOCKDOWN &&
      fighter.state !== FighterActionState.KNOCKOUT;

    return solveSkeleton(finalPose, props, shouldGroundClamp);
  }
}
