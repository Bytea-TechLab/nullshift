// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
import { Fighter, MAX_GUARD_GAUGE } from './Fighter';
import { HitboxSystem } from './HitboxSystem';
import { FighterStateMachine } from './FighterState';
import { FighterActionState, AttackType } from './Types';
import { ArenaDefinition } from '../arenas/neon09';

export interface CombatEvent {
  type: 'hit' | 'block' | 'parry' | 'burst' | 'knockdown' | 'ko' | 'clash' | 'armor' | 'throw_tech' | 'guard_break';
  attacker: Fighter;
  defender: Fighter;
  damage: number;
  x: number;
  y: number;
  sfx: string;
  hitstop?: number;
  shakeTrauma?: number;
  isCounterHit?: boolean;
  isPunish?: boolean;
  isScaled?: boolean;
  isUltimate?: boolean;
  isHardKnockdown?: boolean;
  isThrow?: boolean;
  guardBrokenBy?: 'low' | 'overhead';
}

export class CombatSystem {
  /**
   * Resolves interactions between two fighters during a single tick.
   * Returns list of combat events for audio/effects playback.
   */
  public static resolve(f1: Fighter, f2: Fighter, arena?: ArenaDefinition): CombatEvent[] {
    const events: CombatEvent[] = [];

    // Push apart if overlapping bodies (clamped to arena boundaries so cornered fighters never clip walls)
    this.resolveBodyOverlap(f1, f2, arena?.minX ?? 50, arena?.maxX ?? 670);

    // Check burst shockwaves
    if (f1.burstShockwaveActive && !FighterStateMachine.isInvulnerable(f2.state)) {
      const dist = Math.abs(f1.x - f2.x);
      if (dist < f1.burstRadius + 30) {
        this.applyBurstImpact(f1, f2, events);
      }
    }
    if (f2.burstShockwaveActive && !FighterStateMachine.isInvulnerable(f1.state)) {
      const dist = Math.abs(f2.x - f1.x);
      if (dist < f2.burstRadius + 30) {
        this.applyBurstImpact(f2, f1, events);
      }
    }

    // Check simultaneous attack clash
    const clashEvent = this.checkAttackClash(f1, f2);
    if (clashEvent) {
      events.push(clashEvent);
      return events;
    }

    // Resolve attacks f1 -> f2
    const event1 = this.resolveSingleAttack(f1, f2);
    if (event1) events.push(event1);

    // Resolve attacks f2 -> f1
    const event2 = this.resolveSingleAttack(f2, f1);
    if (event2) events.push(event2);

    return events;
  }

  private static resolveBodyOverlap(f1: Fighter, f2: Fighter, minX: number, maxX: number): void {
    const minDistance = 28;
    const dx = f2.x - f1.x;
    const dist = Math.abs(dx);

    if (dist < minDistance && f1.isGrounded && f2.isGrounded) {
      const push = (minDistance - dist) / 2;
      if (dx >= 0) {
        f1.x -= push;
        f2.x += push;
      } else {
        f1.x += push;
        f2.x -= push;
      }

      // Clamp both fighters strictly within arena walls (corner pushback shifts the non-cornered fighter)
      if (f1.x < minX) {
        const overflow = minX - f1.x;
        f1.x = minX;
        f2.x = Math.min(maxX, f2.x + overflow);
      } else if (f1.x > maxX) {
        const overflow = f1.x - maxX;
        f1.x = maxX;
        f2.x = Math.max(minX, f2.x - overflow);
      }
      if (f2.x < minX) {
        const overflow = minX - f2.x;
        f2.x = minX;
        f1.x = Math.min(maxX, f1.x + overflow);
      } else if (f2.x > maxX) {
        const overflow = f2.x - maxX;
        f2.x = maxX;
        f1.x = Math.max(minX, f1.x - overflow);
      }
    }
  }

  private static checkAttackClash(f1: Fighter, f2: Fighter): CombatEvent | null {
    if (
      f1.state === FighterActionState.ATTACK_ACTIVE &&
      f2.state === FighterActionState.ATTACK_ACTIVE &&
      !f1.hasHitTarget &&
      !f2.hasHitTarget
    ) {
      const h1 = f1.getActiveWorldHitbox();
      const h2 = f2.getActiveWorldHitbox();
      const hurt1 = f1.getWorldHurtbox();
      const hurt2 = f2.getWorldHurtbox();

      if (h1 && h2) {
        const hitboxOverlap = HitboxSystem.checkOverlap(h1, h2);
        const mutualHitOverlap = HitboxSystem.checkOverlap(h1, hurt2) && HitboxSystem.checkOverlap(h2, hurt1);

        if (hitboxOverlap || mutualHitOverlap) {
          // Disarm both active attacks
          f1.hasHitTarget = true;
          f2.hasHitTarget = true;

          // Push both fighters away
          f1.vx = -f1.direction * 4.0;
          f2.vx = -f2.direction * 4.0;

          f1.flashTicks = 8;
          f1.flashColor = '#ffff00';
          f2.flashTicks = 8;
          f2.flashColor = '#ffff00';

          const clashX = (f1.x + f2.x) / 2;
          const clashY = (f1.y + f2.y) / 2 - 35;
          return {
            type: 'clash',
            attacker: f1,
            defender: f2,
            damage: 0,
            x: clashX,
            y: clashY,
            sfx: 'clash',
            hitstop: 6,
            shakeTrauma: 0.5
          };
        }
      }
    }
    return null;
  }

  private static applyBurstImpact(source: Fighter, target: Fighter, events: CombatEvent[]): void {
    target.vx = (target.x >= source.x ? 1 : -1) * 12.0;
    target.vy = -6.0;
    target.isGrounded = false;
    target.transitionTo(FighterActionState.KNOCKDOWN);
    target.flashTicks = 10;
    target.flashColor = '#ffffff';

    events.push({
      type: 'burst',
      attacker: source,
      defender: target,
      damage: 15,
      x: (source.x + target.x) / 2,
      y: target.y - 30,
      sfx: 'burst_shockwave',
      hitstop: 8,
      shakeTrauma: 0.75
    });
  }

  private static resolveSingleAttack(attacker: Fighter, defender: Fighter): CombatEvent | null {
    const hitbox = attacker.getActiveWorldHitbox();
    if (!hitbox || attacker.hasHitTarget) {
      return null;
    }

    // Invulnerability check
    if (FighterStateMachine.isInvulnerable(defender.state)) {
      return null;
    }

    const hurtbox = defender.getWorldHurtbox();
    const overlaps = HitboxSystem.checkOverlap(hitbox, hurtbox);

    if (!overlaps) {
      return null;
    }

    // Mark attack as having hit a target (prevents multi-hitting on same swing)
    attacker.hasHitTarget = true;
    const move = attacker.currentMove!;
    const hitCoords = HitboxSystem.getIntersectionCenter(hitbox, hurtbox);

    // 0.4. THROW TARGET VALIDATION: Throws miss airborne or hitstunned opponents
    if (move.isThrow) {
      if (!defender.isGrounded || defender.state === FighterActionState.HITSTUN) {
        return null;
      }
    }

    // 0.5. THROW TECH CHECK (Defender also attempting throw or teching within throw window)
    if (move.isThrow) {
      const defenderTeching =
        (defender.currentMove?.isThrow &&
          (defender.state === FighterActionState.ATTACK_STARTUP || defender.state === FighterActionState.ATTACK_ACTIVE)) ||
        defender.throwTechWindowTicks > 0;
      if (defenderTeching) {
        attacker.vx = -attacker.direction * 5.0;
        defender.vx = -defender.direction * 5.0;
        attacker.transitionTo(FighterActionState.IDLE);
        defender.transitionTo(FighterActionState.IDLE);
        attacker.currentMove = null;
        defender.currentMove = null;
        attacker.flashTicks = 8;
        attacker.flashColor = '#00ffcc';
        defender.flashTicks = 8;
        defender.flashColor = '#00ffcc';
        return {
          type: 'throw_tech',
          attacker,
          defender,
          damage: 0,
          x: hitCoords.x,
          y: hitCoords.y,
          sfx: 'throw_tech',
          hitstop: 10,
          shakeTrauma: 0.5
        };
      }
    }

    // 1. PARRY CHECK (Throws bypass normal block & parry!)
    if (defender.state === FighterActionState.PARRY && !move.isThrow) {
      if (defender.comboHitsReceived >= 2) {
        defender.finalizeComboState(true);
      }
      defender.parrySuccessTicks = 15;
      defender.parriesLanded++;
      defender.gainEnergy(25);
      defender.flashTicks = 12;
      defender.flashColor = '#00ffff';

      // Attacker is parried! Heavy recovery stun
      attacker.hitstunDuration = 26;
      attacker.transitionTo(FighterActionState.HITSTUN);
      attacker.vx = -attacker.direction * 3.5;
      attacker.flashTicks = 14;
      attacker.flashColor = '#ffdd00';

      return {
        type: 'parry',
        attacker,
        defender,
        damage: 0,
        x: hitCoords.x,
        y: hitCoords.y,
        sfx: 'parry_deflect',
        hitstop: 14,
        shakeTrauma: 0.8
      };
    }

    // 2. BLOCK CHECK (with Low vs Standing and Overhead vs Crouching guard rules!)
    const isCrouchBlocking = defender.state === FighterActionState.CROUCH && defender.isBlocking;
    const isStandBlocking = defender.state === FighterActionState.BLOCK;
    const isDefending = isStandBlocking || isCrouchBlocking;
    const hitHeight =
      move.hitHeight ??
      (move.type === AttackType.CROUCH_LIGHT || move.type === AttackType.CROUCH_HEAVY
        ? 'low'
        : move.type === AttackType.OVERHEAD ||
            move.type === AttackType.AERIAL ||
            move.type === AttackType.AERIAL_HEAVY ||
            move.type === AttackType.AERIAL_DOWN
          ? 'overhead'
          : 'mid');

    let guardBrokenBy: 'low' | 'overhead' | undefined;
    let blockSucceeds = isDefending && !move.unblockable && !move.isThrow;
    if (blockSucceeds && hitHeight === 'low' && isStandBlocking) {
      blockSucceeds = false;
      guardBrokenBy = 'low';
    } else if (blockSucceeds && hitHeight === 'overhead' && isCrouchBlocking) {
      blockSucceeds = false;
      guardBrokenBy = 'overhead';
    }

    if (blockSucceeds) {
      if (defender.comboHitsReceived >= 2) {
        defender.finalizeComboState(true);
      }
      // Chip damage scales up meaningfully on Specials & Overdrives (still non-lethal min 1 HP)
      let chipMultiplier = attacker.stats.id === 'zero' ? 0.20 : 0.15;
      if (move.type === AttackType.SPECIAL) {
        chipMultiplier = attacker.stats.id === 'zero' ? 0.26 : 0.22;
      } else if (move.type === AttackType.ULTIMATE) {
        chipMultiplier = attacker.stats.id === 'zero' ? 0.32 : 0.28;
      }
      const rawChip = Math.max(1, Math.round(move.damage * chipMultiplier));
      const chipDamage = Math.min(rawChip, Math.max(0, defender.health - 1));
      if (chipDamage > 0) {
        defender.health = Math.max(1, defender.health - chipDamage);
        attacker.totalDamageDealt += chipDamage;
      }
      defender.gainEnergy(move.energyGain * 0.5);
      defender.blockstunTicks = Math.max(defender.blockstunTicks, move.blockstunTicks);
      if (defender.state !== FighterActionState.CROUCH) {
        defender.transitionTo(FighterActionState.BLOCK);
      }
      defender.vx = attacker.direction * (move.knockbackX * 0.45);
      defender.flashTicks = 5;
      defender.flashColor = '#4488ff';

      attacker.gainEnergy(move.energyGain * 0.4);

      // Guard Gauge buildup -> shatters at 100 into GUARD BREAK stun!
      const guardBuild =
        move.type === AttackType.ULTIMATE
          ? 50
          : move.type === AttackType.SPECIAL
            ? 34
            : move.type === AttackType.HEAVY || move.type === AttackType.CROUCH_HEAVY || move.type === AttackType.OVERHEAD
              ? 24
              : 10;
      defender.guardGauge = Math.min(MAX_GUARD_GAUGE, defender.guardGauge + guardBuild);

      if (defender.guardGauge >= MAX_GUARD_GAUGE) {
        defender.guardGauge = 0;
        defender.isBlocking = false;
        defender.blockstunTicks = 0;
        defender.hitstunDuration = 30;
        defender.transitionTo(FighterActionState.HITSTUN);
        defender.flashTicks = 14;
        defender.flashColor = '#ff5500';
        return {
          type: 'guard_break',
          attacker,
          defender,
          damage: chipDamage,
          x: hitCoords.x,
          y: hitCoords.y,
          sfx: 'slam_heavy',
          hitstop: 14,
          shakeTrauma: 0.85
        };
      }

      return {
        type: 'block',
        attacker,
        defender,
        damage: chipDamage,
        x: hitCoords.x,
        y: hitCoords.y,
        sfx: 'block_impact',
        hitstop: move.isUltimate ? 6 : 3,
        shakeTrauma: move.isUltimate ? 0.45 : 0.2
      };
    }

    // 2.5. SUPER ARMOR CHECK (BASTION passive on Heavy / Special / Ultimate)
    if (
      defender.superArmorAvailable &&
      !move.isUltimate &&
      (defender.state === FighterActionState.ATTACK_STARTUP || defender.state === FighterActionState.ATTACK_ACTIVE)
    ) {
      defender.superArmorAvailable = false;
      const armorDamage = Math.max(5, Math.round(move.damage * 0.45));
      defender.health = Math.max(1, defender.health - armorDamage);
      attacker.totalDamageDealt += armorDamage;
      defender.flashTicks = 10;
      defender.flashColor = '#ffaa00';
      attacker.gainEnergy(move.energyGain * 0.5);

      return {
        type: 'armor',
        attacker,
        defender,
        damage: armorDamage,
        x: hitCoords.x,
        y: hitCoords.y,
        sfx: 'armor_absorb',
        hitstop: 6,
        shakeTrauma: 0.45
      };
    }

    // 3. CLEAN HIT RESOLUTION
    // Determine hit reaction type
    if (!defender.isGrounded) {
      defender.hitReactionType = 'air';
    } else if (defender.state === FighterActionState.CROUCH) {
      defender.hitReactionType = 'crouch';
    } else if (move.type === AttackType.HEAVY || move.type === AttackType.CROUCH_HEAVY || move.type === AttackType.SPECIAL || move.type === AttackType.ULTIMATE) {
      defender.hitReactionType = 'heavy';
    } else {
      defender.hitReactionType = 'light';
    }

    // Check Counter-Hit (startup) vs Punish (recovery / parry_recovery)
    const isCounterHit = defender.state === FighterActionState.ATTACK_STARTUP;
    const isPunish =
      defender.state === FighterActionState.ATTACK_RECOVERY ||
      defender.state === FighterActionState.PARRY_RECOVERY;
    const counterMultiplier = isCounterHit ? 1.15 : (isPunish ? 1.12 : 1.0);
    if (isCounterHit || isPunish) {
      attacker.counterHitsLanded++;
    }

    // Calculate damage scaling: diminishes damage in high combos + penalizes same-move spam
    const repeatCount = defender.comboMoveCounts[move.id] || 0;
    const repeatPenalty = Math.max(0.4, 1.0 - repeatCount * 0.2);
    const comboFloor = move.isUltimate ? 0.55 : 0.2;
    const comboFactor = Math.max(comboFloor, 1.0 - defender.comboHitsReceived * 0.12);
    const isScaled = comboFactor < 0.99 || repeatPenalty < 0.99;
    const finalDamage = Math.max(5, Math.round(move.damage * comboFactor * repeatPenalty * counterMultiplier));

    // VANTA passive: +20% energy gain on varied combo hits
    const isNewComboMove = !defender.comboUniqueMoves.has(move.id);
    const energyBonus = (attacker.stats.id === 'vanta' && isNewComboMove && defender.comboHitsReceived >= 1) ? 1.2 : 1.0;

    defender.applyDamage(finalDamage);
    defender.registerComboHitReceived(
      move.id,
      finalDamage,
      isCounterHit,
      !defender.isGrounded,
      Boolean(move.isUltimate),
      move.name
    );
    attacker.totalDamageDealt += finalDamage;
    attacker.maxComboDealt = Math.max(attacker.maxComboDealt, defender.comboHitsReceived);
    defender.gainEnergy(move.energyGain * 0.35);
    attacker.gainEnergy(Math.round(move.energyGain * energyBonus));

    // Apply knockback adjusted by defender weight
    const weightFactor = 1.0 / defender.stats.weight;
    const knockbackMult = isCounterHit ? 1.2 : 1.0;
    defender.vx = attacker.direction * (move.knockbackX * weightFactor * knockbackMult);
    defender.vy = move.knockbackY * weightFactor * knockbackMult;

    if (defender.vy < -1) {
      defender.isGrounded = false;
    }

    defender.flashTicks = move.isUltimate ? 14 : 8;
    defender.flashColor = move.isUltimate ? attacker.stats.energyColor : (isCounterHit ? '#ffcc00' : '#ffffff');

    // Hitstop scaled to move intensity
    let hitstop = 4;
    let shakeTrauma = 0.3;

    if (move.type === AttackType.ULTIMATE) {
      hitstop = 20;
      shakeTrauma = 1.0;
    } else if (move.type === AttackType.AERIAL_HEAVY) {
      hitstop = 11;
      shakeTrauma = 0.78;
    } else if (move.type === AttackType.HEAVY || move.type === AttackType.CROUCH_HEAVY) {
      hitstop = 10;
      shakeTrauma = 0.7;
    } else if (move.type === AttackType.SPECIAL) {
      hitstop = 14;
      shakeTrauma = 0.95;
    } else if (move.type === AttackType.AERIAL) {
      hitstop = 6;
      shakeTrauma = 0.45;
    }

    if (isCounterHit) {
      hitstop += 3;
      shakeTrauma = Math.min(1.0, shakeTrauma + 0.2);
    } else if (isPunish) {
      hitstop += 2;
      shakeTrauma = Math.min(1.0, shakeTrauma + 0.15);
    }

    if (defender.health <= 0) {
      defender.transitionTo(FighterActionState.KNOCKOUT);
      return {
        type: 'ko',
        attacker,
        defender,
        damage: finalDamage,
        x: hitCoords.x,
        y: hitCoords.y,
        sfx: 'ko_impact',
        hitstop: 25,
        shakeTrauma: 1.0,
        isCounterHit,
        isPunish,
        isScaled,
        isUltimate: Boolean(move.isUltimate)
      };
    }

    // Anti-infinite hitstun decay on repeated moves
    const hitstunDecay = repeatCount * 3;
    defender.hitstunDuration = Math.max(10, move.hitstunTicks + (isCounterHit ? 5 : (isPunish ? 4 : 0)) - hitstunDecay);

    // Air Heavy finishers or high-launch moves cause hard knockdown
    const forceAirFinisherKnockdown =
      move.type === AttackType.AERIAL_HEAVY ||
      (defender.comboAirHitsReceived >= 3 && !defender.isGrounded);
    const isHardKnockdown = forceAirFinisherKnockdown || Math.abs(move.knockbackY) > 3;

    if (isHardKnockdown) {
      defender.transitionTo(FighterActionState.KNOCKDOWN);
    } else {
      defender.transitionTo(FighterActionState.HITSTUN);
    }

    return {
      type: 'hit',
      attacker,
      defender,
      damage: finalDamage,
      x: hitCoords.x,
      y: hitCoords.y,
      sfx: move.sfx,
      hitstop,
      shakeTrauma,
      isCounterHit,
      isPunish,
      isScaled,
      isUltimate: Boolean(move.isUltimate),
      isHardKnockdown,
      isThrow: Boolean(move.isThrow),
      guardBrokenBy
    };
  }
}
