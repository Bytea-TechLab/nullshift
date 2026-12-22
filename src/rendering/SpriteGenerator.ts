import { Fighter } from '../combat/Fighter';
import { FighterActionState, AttackType } from '../combat/Types';
import { effectsManager } from './EffectsManager';
import { AnimationController } from '../animation/AnimationController';
import { CHARACTER_PROPORTIONS } from '../animation/SkeletonTypes';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';

export class SpriteGenerator {
  /**
   * Main fighter rendering function.
   * Evaluates the hierarchical articulated 2D skeleton with pose cross-fading,
   * ground-foot clamping, squash & stretch, weapon trails, and renders the
   * high-detail pixel-art character via PixelCharacterRenderer.
   */
  public static drawFighter(ctx: CanvasRenderingContext2D, fighter: Fighter, isReflection: boolean = false): void {
    ctx.save();

    const fx = Math.round(fighter.x);
    const fy = Math.round(fighter.y);

    // Hitstop micro-vibration on struck fighter for brutal impact feel
    let microShakeX = 0;
    if (!isReflection && effectsManager.hitstopTicks > 0 && fighter.state === FighterActionState.HITSTUN) {
      microShakeX = effectsManager.hitstopTicks % 2 === 0 ? 2 : -2;
    }

    ctx.translate(fx + microShakeX, fy);

    // Biomechanical Squash & Stretch on landing and jump launch
    let scaleX = 1.0;
    let scaleY = 1.0;
    if (!isReflection) {
      if (fighter.landingSquashTicks > 0) {
        const s = fighter.landingSquashTicks / 6;
        scaleX = 1.0 + 0.14 * s;
        scaleY = 1.0 - 0.12 * s;
      } else if (!fighter.isGrounded && fighter.vy < -4) {
        scaleX = 0.92;
        scaleY = 1.08;
      }
    }

    if (isReflection) {
      ctx.scale(fighter.direction, -1);
      ctx.globalAlpha = 0.22;
    } else {
      ctx.scale(fighter.direction * scaleX, scaleY);
    }

    // Flash overlay on hit or parry, or Super-Armor golden glow
    if (fighter.flashTicks > 0 && fighter.flashColor) {
      ctx.shadowColor = fighter.flashColor;
      ctx.shadowBlur = 14;
    } else if (!isReflection && fighter.superArmorAvailable) {
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 12;
    }

    const { silhouetteType, energyColor } = fighter.stats;
    const state = fighter.state;
    const tick = fighter.stateTick;

    // Evaluate hierarchical articulated 2D skeleton with smooth pose cross-fading
    const skeleton = AnimationController.evaluateSkeleton(fighter);
    const props = CHARACTER_PROPORTIONS[silhouetteType];

    // Record motion afterimages during fast moves (dodge, burst, specials, ultimates, high-speed knockback)
    const isFastAttack =
      (fighter.currentMove?.type === AttackType.SPECIAL || fighter.currentMove?.type === AttackType.ULTIMATE) &&
      state === FighterActionState.ATTACK_ACTIVE;
    if (
      !isReflection &&
      (state === FighterActionState.DODGE ||
        state === FighterActionState.BURST ||
        isFastAttack ||
        Math.abs(fighter.vx) > 8.5)
    ) {
      if (tick % 2 === 0) {
        const curDir = fighter.direction;
        const snapshotSkel = skeleton;
        effectsManager.addAfterimage(fx, fy, curDir, energyColor, (afterCtx) => {
          afterCtx.save();
          afterCtx.translate(fx, fy);
          afterCtx.scale(curDir, 1);
          PixelCharacterRenderer.draw(afterCtx, fighter, snapshotSkel, props, true);
          afterCtx.restore();
        });
      }
    }

    // Ground Contact Shadow (only in main pass)
    if (!isReflection) {
      this.drawGroundShadow(ctx, fighter);
      this.drawBodyStateAuras(ctx, fighter, tick);
    }

    // 2-frame crisp bright impact silhouette flash on fresh hit
    const isHitSilhouetteFlash =
      !isReflection &&
      fighter.flashTicks >= 6 &&
      (state === FighterActionState.HITSTUN || state === FighterActionState.KNOCKDOWN || state === FighterActionState.KNOCKOUT);

    // Render Articulated High-Detail Pixel-Art Character
    PixelCharacterRenderer.draw(ctx, fighter, skeleton, props, isHitSilhouetteFlash);

    // Telegraphed Attack Startup Glint with Color-Coded Height Cues:
    // Amber = Overhead, Cyan = Low, Magenta = Throw, Character Color = Heavy/Special/Ultimate
    if (!isReflection && state === FighterActionState.ATTACK_STARTUP && fighter.currentMove) {
      const mt = fighter.currentMove.type;
      let glintColor: string | null = null;
      let glintScale = 1.0;
      if (mt === AttackType.OVERHEAD || mt === AttackType.AERIAL_DOWN) {
        glintColor = '#ffaa00';
        glintScale = 1.25;
      } else if (mt === AttackType.THROW) {
        glintColor = '#ff44ff';
        glintScale = 1.15;
      } else if (mt === AttackType.CROUCH_LIGHT || mt === AttackType.CROUCH_HEAVY) {
        glintColor = '#00e5ff';
        glintScale = 0.95;
      } else if (mt === AttackType.HEAVY || mt === AttackType.SPECIAL || mt === AttackType.ULTIMATE) {
        glintColor = energyColor;
        glintScale = fighter.currentMove.isUltimate ? 1.6 : 1.0;
      }
      if (glintColor) {
        this.drawStartupGlint(ctx, glintColor, fighter.moveTick, glintScale, skeleton.frontHand.x, skeleton.frontHand.y);
      }
    }

    // Energy Shield Barrier on Block/Parry
    if (state === FighterActionState.BLOCK || state === FighterActionState.PARRY || fighter.isBlocking) {
      this.drawDefenseShield(ctx, state, energyColor, tick, fighter.crouchTransition > 0.4);
    }

    ctx.restore();
  }

  private static drawBodyStateAuras(ctx: CanvasRenderingContext2D, fighter: Fighter, tick: number): void {
    const hpRatio = fighter.health / Math.max(1, fighter.stats.maxHealth);
    const pulse = 0.5 + Math.sin(tick * 0.25) * 0.5;

    ctx.save();
    // 1. Overdrive Ready (100 Energy) — luminous rising aura ring around fighter
    if (fighter.energy >= 100) {
      ctx.strokeStyle = fighter.stats.energyColor;
      ctx.globalAlpha = 0.32 + pulse * 0.28;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, -34, 18 + pulse * 3, 30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Critical HP (< 25%) — crimson warning pulse at base
    if (hpRatio > 0 && hpRatio <= 0.25) {
      ctx.strokeStyle = '#ff1144';
      ctx.globalAlpha = 0.35 + pulse * 0.4;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -2, 24 + pulse * 4, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Super-Armor Active — bold amber armor hexagon around chest
    if (fighter.superArmorAvailable) {
      ctx.strokeStyle = '#ffaa00';
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -36, 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Blockstun tension lines
    if (fighter.blockstunTicks > 0) {
      ctx.strokeStyle = '#66bbff';
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(16, -48);
      ctx.lineTo(24, -52);
      ctx.moveTo(18, -32);
      ctx.lineTo(26, -32);
      ctx.stroke();
    }
    ctx.restore();
  }

  private static drawGroundShadow(ctx: CanvasRenderingContext2D, fighter: Fighter): void {
    const heightAboveGround = Math.max(0, 290 - fighter.y);
    const shadowScale = Math.max(0.4, 1.0 - heightAboveGround / 150);
    const shadowAlpha = Math.max(0.15, 0.5 - heightAboveGround / 200);

    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private static drawStartupGlint(
    ctx: CanvasRenderingContext2D,
    color: string,
    tick: number,
    scale: number,
    gx: number,
    gy: number
  ): void {
    ctx.save();
    const r = (6 + Math.sin(tick * 0.8) * 3) * scale;
    ctx.translate(Math.round(gx), Math.round(gy));
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.6);
    ctx.lineTo(r * 0.35, -r * 0.35);
    ctx.lineTo(r * 1.6, 0);
    ctx.lineTo(r * 0.35, r * 0.35);
    ctx.lineTo(0, r * 1.6);
    ctx.lineTo(-r * 0.35, r * 0.35);
    ctx.lineTo(-r * 1.6, 0);
    ctx.lineTo(-r * 0.35, -r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private static drawDefenseShield(
    ctx: CanvasRenderingContext2D,
    state: FighterActionState,
    _energyColor: string,
    tick: number,
    isCrouching: boolean
  ): void {
    ctx.save();
    const isParry = state === FighterActionState.PARRY;
    const shieldColor = isParry ? '#00ffff' : '#3388ff';
    const shieldAlpha = isParry ? 0.65 + Math.sin(tick * 0.4) * 0.2 : 0.45;

    ctx.shadowColor = shieldColor;
    ctx.shadowBlur = isParry ? 16 : 8;
    ctx.strokeStyle = shieldColor;
    ctx.lineWidth = isParry ? 3 : 2;
    ctx.fillStyle = isParry ? 'rgba(0, 255, 255, 0.2)' : 'rgba(50, 120, 255, 0.15)';

    const yOffset = isCrouching ? 22 : 0;

    // Curved hexagonal energy barrier anchored above ground
    ctx.beginPath();
    ctx.moveTo(14, -68 + yOffset);
    ctx.lineTo(26, -46 + yOffset);
    ctx.lineTo(24, -20 + yOffset);
    ctx.lineTo(12, 0);
    ctx.stroke();

    ctx.globalAlpha = shieldAlpha;
    ctx.fillRect(16, -56 + yOffset, 8, isCrouching ? 34 : 48);
    ctx.restore();
  }
}
