import { Fighter } from '../combat/Fighter';
import { ArenaDefinition } from '../arenas/neon09';
import { AttackType, FighterActionState, FighterInputState } from '../combat/Types';

export type AIDifficulty = 'easy' | 'normal' | 'hard';

export const AI_DIFFICULTY_LABELS: Record<AIDifficulty, string> = {
  easy: 'TÁTICO',
  normal: 'VETERANO',
  hard: 'PROTOCOLO ZERO'
};

interface DifficultyProfile {
  decisionInterval: number;
  blockChance: number;
  parryChance: number;
  dodgeChance: number;
  comboCancelChance: number;
  whiffPunishChance: number;
  antiAirChance: number;
  burstEscapeChance: number;
  ultimateChance: number;
  aggression: number;
}

const PROFILES: Record<AIDifficulty, DifficultyProfile> = {
  easy: {
    decisionInterval: 14,
    blockChance: 0.30,
    parryChance: 0.05,
    dodgeChance: 0.12,
    comboCancelChance: 0.32,
    whiffPunishChance: 0.25,
    antiAirChance: 0.20,
    burstEscapeChance: 0.25,
    ultimateChance: 0.35,
    aggression: 0.45
  },
  normal: {
    decisionInterval: 8,
    blockChance: 0.58,
    parryChance: 0.16,
    dodgeChance: 0.28,
    comboCancelChance: 0.68,
    whiffPunishChance: 0.58,
    antiAirChance: 0.52,
    burstEscapeChance: 0.55,
    ultimateChance: 0.65,
    aggression: 0.65
  },
  hard: {
    decisionInterval: 4,
    blockChance: 0.78,
    parryChance: 0.32,
    dodgeChance: 0.42,
    comboCancelChance: 0.90,
    whiffPunishChance: 0.84,
    antiAirChance: 0.78,
    burstEscapeChance: 0.80,
    ultimateChance: 0.88,
    aggression: 0.82
  }
};

export class CPUFighterAI {
  public difficulty: AIDifficulty;
  private decisionCooldown: number = 0;
  private holdBlockTicks: number = 0;
  private moveIntent: -1 | 0 | 1 = 0;
  private moveIntentTicks: number = 0;
  private crouchIntentTicks: number = 0;
  private opponentAttackCounter: number = 0;

  constructor(difficulty: AIDifficulty = 'normal') {
    this.difficulty = difficulty;
  }

  public reset(): void {
    this.decisionCooldown = 0;
    this.holdBlockTicks = 0;
    this.moveIntent = 0;
    this.moveIntentTicks = 0;
    this.crouchIntentTicks = 0;
    this.opponentAttackCounter = 0;
  }

  private getPreferredRange(self: Fighter): { min: number; max: number } {
    switch (self.stats.id) {
      case 'zero':
        return { min: 65, max: 125 };
      case 'phase':
        return { min: 32, max: 62 };
      case 'bastion':
        return { min: 40, max: 78 };
      case 'null_omega':
        // Boss controls mid-close pressure range; Phase 2 closes in aggressively
        return self.health < self.stats.maxHealth * 0.5 ? { min: 34, max: 74 } : { min: 48, max: 94 };
      case 'vanta':
      default:
        return { min: 44, max: 82 };
    }
  }

  public computeInput(self: Fighter, opponent: Fighter, arena: ArenaDefinition): FighterInputState {
    const input: FighterInputState = {
      left: false,
      right: false,
      up: false,
      down: false,
      lightAttack: false,
      heavyAttack: false,
      blockParry: false,
      special: false,
      dodge: false,
      burst: false,
      ultimate: false
    };

    const baseProfile = PROFILES[this.difficulty];
    // Final Boss NULL//OMEGA Phase 2 Overclock (< 50% HP): heightened tactical pressure while remaining fair
    const isBossPhase2 = self.stats.id === 'null_omega' && self.health < self.stats.maxHealth * 0.5;
    const profile: DifficultyProfile = isBossPhase2
      ? {
          ...baseProfile,
          decisionInterval: Math.max(3, baseProfile.decisionInterval - 1),
          aggression: Math.min(0.92, baseProfile.aggression + 0.1),
          comboCancelChance: Math.min(0.95, baseProfile.comboCancelChance + 0.05),
          whiffPunishChance: Math.min(0.9, baseProfile.whiffPunishChance + 0.06),
          ultimateChance: 0.95
        }
      : baseProfile;
    const dx = opponent.x - self.x;
    const dist = Math.abs(dx);
    const dirToOpponent: -1 | 1 = dx >= 0 ? 1 : -1;
    const preferred = this.getPreferredRange(self);

    // Track opponent aggression for adaptive defense
    if (opponent.state === FighterActionState.ATTACK_STARTUP && opponent.stateTick === 1) {
      this.opponentAttackCounter = Math.min(10, this.opponentAttackCounter + 1);
    } else if (opponent.state === FighterActionState.IDLE && this.opponentAttackCounter > 0 && self.stateTick % 30 === 0) {
      this.opponentAttackCounter--;
    }

    // 1. BURST ESCAPE WHEN TRAPPED IN COMBO
    if (self.state === FighterActionState.HITSTUN && self.comboHitsReceived >= 3 && self.energy >= 50) {
      if (Math.random() < profile.burstEscapeChance * 0.25) {
        input.burst = true;
        return input;
      }
    }

    // 2. HIT-CONFIRM COMBO CANCELLING (Immediate, doesn't wait for neutral cooldown)
    if (
      (self.state === FighterActionState.ATTACK_ACTIVE || self.state === FighterActionState.ATTACK_RECOVERY) &&
      self.hasHitTarget &&
      self.currentMove
    ) {
      const canCancel = self.currentMove.canCancelInto || [];
      if (Math.random() < profile.comboCancelChance) {
        // Air Light -> Air Heavy Finisher!
        if (!self.isGrounded && canCancel.includes(AttackType.AERIAL_HEAVY)) {
          input.heavyAttack = true;
          return input;
        }
        // Finisher into Ultimate if full energy
        if (canCancel.includes(AttackType.ULTIMATE) && self.energy >= 100 && Math.random() < profile.ultimateChance) {
          input.ultimate = true;
          return input;
        }
        // Launcher jump-cancel chase!
        if (self.currentMove.jumpCancelOnHit && Math.random() < 0.6) {
          input.up = true;
          return input;
        }
        // Cancel into Special if energy available
        const specialCost = self.stats.moves.special?.energyCost ?? 40;
        if (canCancel.includes(AttackType.SPECIAL) && self.energy >= specialCost && dist < 110) {
          input.special = true;
          return input;
        }
        // Light -> Launcher (Down + Heavy) or Standing Heavy or Light Chain
        if (self.currentMove.type === AttackType.LIGHT && dist < 82) {
          const routeRoll = Math.random();
          if (self.attackChainStep === 0 && routeRoll < 0.35) {
            input.lightAttack = true;
            return input;
          }
          if (canCancel.includes(AttackType.CROUCH_HEAVY) && routeRoll < 0.65) {
            input.down = true;
            input.heavyAttack = true;
            return input;
          }
          if (canCancel.includes(AttackType.HEAVY)) {
            input.heavyAttack = true;
            return input;
          }
        }
        // PHASE Dodge-Cancel repositioning on Heavy hit
        if (self.stats.id === 'phase' && self.currentMove.type === AttackType.HEAVY && Math.random() < 0.4) {
          input.dodge = true;
          if (dirToOpponent > 0) input.right = true;
          else input.left = true;
          return input;
        }
      }
      return input;
    }

    // 3. AIRBORNE ATTACKS (includes Downward Dive Jump-In!)
    if (!self.isGrounded && self.state === FighterActionState.JUMP) {
      if (dirToOpponent > 0) input.right = true;
      else input.left = true;

      if (dist < 72 && Math.abs(self.y - opponent.y) < 60 && !self.currentMove) {
        if (self.vy > 0 && Math.random() < 0.45) {
          input.down = true;
          input.lightAttack = true; // AERIAL_DOWN jump-in!
        } else {
          input.lightAttack = true;
        }
      }
      return input;
    }

    // 4. MAINTAIN ACTIVE BLOCKING
    if (this.holdBlockTicks > 0) {
      this.holdBlockTicks--;
      input.blockParry = true;
      if (this.crouchIntentTicks > 0) {
        this.crouchIntentTicks--;
        input.down = true;
      }
      return input;
    }

    // 5. REACTIVE DEFENSE AGAINST INCOMING ATTACKS
    const opponentAttacking =
      opponent.state === FighterActionState.ATTACK_STARTUP ||
      opponent.state === FighterActionState.ATTACK_ACTIVE;

    if (opponentAttacking && dist < 115) {
      // Throw Tech reaction if opponent attempts a throw!
      if (opponent.currentMove?.isThrow && dist < 58) {
        const techChance = this.difficulty === 'hard' ? 0.58 : this.difficulty === 'normal' ? 0.32 : 0.12;
        if (Math.random() < techChance) {
          input.throw = true;
          return input;
        }
      }

      const adaptBonus = this.opponentAttackCounter * 0.03;
      const roll = Math.random();
      if (roll < profile.parryChance + adaptBonus * 0.5 && opponent.state === FighterActionState.ATTACK_STARTUP && !opponent.currentMove?.isThrow) {
        // Tap parry!
        input.blockParry = true;
        this.holdBlockTicks = 2;
        return input;
      } else if (roll < profile.parryChance + profile.blockChance + adaptBonus) {
        input.blockParry = true;
        this.holdBlockTicks = 12;
        const oppMoveType = opponent.currentMove?.type;
        const isLow = oppMoveType === AttackType.CROUCH_LIGHT || oppMoveType === AttackType.CROUCH_HEAVY;
        const isOverhead =
          oppMoveType === AttackType.OVERHEAD ||
          oppMoveType === AttackType.AERIAL ||
          oppMoveType === AttackType.AERIAL_HEAVY ||
          oppMoveType === AttackType.AERIAL_DOWN;
        if (isLow) {
          input.down = true;
          this.crouchIntentTicks = 12;
        } else if (isOverhead) {
          input.down = false;
          this.crouchIntentTicks = 0;
        }
        return input;
      } else if (roll < profile.parryChance + profile.blockChance + profile.dodgeChance) {
        input.dodge = true;
        // Phase dodges forward to cross-up; others dodge away from corner
        const nearLeftWall = self.x < arena.minX + 80;
        const nearRightWall = self.x > arena.maxX - 80;
        if (self.stats.id === 'phase' || nearLeftWall || nearRightWall) {
          if (dirToOpponent > 0) input.right = true;
          else input.left = true;
        } else {
          if (dirToOpponent > 0) input.left = true;
          else input.right = true;
        }
        return input;
      }
    }

    // 6. DECISION COOLDOWN FOR NEUTRAL ACTIONS
    if (this.decisionCooldown > 0) {
      this.decisionCooldown--;
      this.applyMovementIntent(input);
      return input;
    }

    this.decisionCooldown = profile.decisionInterval + Math.floor(Math.random() * 4);

    // 7. ANTI-AIR PUNISH
    if (!opponent.isGrounded && dist < 85 && Math.random() < profile.antiAirChance) {
      input.down = true;
      input.heavyAttack = true;
      return input;
    }

    // 8. WHIFF PUNISH (Opponent stuck in recovery or parry recovery)
    const opponentVulnerable =
      opponent.state === FighterActionState.ATTACK_RECOVERY ||
      opponent.state === FighterActionState.PARRY_RECOVERY;

    if (opponentVulnerable && dist < 120 && Math.random() < profile.whiffPunishChance) {
      if (self.energy >= 100 && Math.random() < profile.ultimateChance) {
        input.ultimate = true;
        return input;
      }
      const specialCost = self.stats.moves.special?.energyCost ?? 40;
      if (self.energy >= specialCost && dist < 105) {
        input.special = true;
        return input;
      }
      if (dist < 82) {
        input.heavyAttack = true;
        return input;
      }
    }

    // 9. ULTIMATE OPPORTUNISTIC FINISH (Zero can fire full-screen!)
    const ultRange = self.stats.id === 'zero' ? 290 : 120;
    if (
      self.energy >= 100 &&
      dist < ultRange &&
      opponent.state !== FighterActionState.DODGE &&
      opponent.state !== FighterActionState.KNOCKDOWN &&
      Math.random() < profile.ultimateChance * 0.35
    ) {
      input.ultimate = true;
      return input;
    }

    // 10. OFFENSE IN PREFERRED RANGE (with Defense-Breaking Mixups vs Blocking Turtles!)
    if (dist <= preferred.max) {
      const oppStandBlocking = opponent.state === FighterActionState.BLOCK;
      const oppCrouchBlocking = opponent.state === FighterActionState.CROUCH && opponent.isBlocking;
      if ((oppStandBlocking || oppCrouchBlocking) && Math.random() < Math.max(0.55, profile.aggression)) {
        const mixRoll = Math.random();
        if (dist < 48 && mixRoll < 0.42) {
          input.throw = true; // Break guard with Throw!
          return input;
        }
        if (oppStandBlocking && mixRoll < 0.78) {
          input.down = true;
          input.heavyAttack = true; // Low sweep opens standing block!
          return input;
        }
        if (oppCrouchBlocking) {
          // Standing Overhead (Forward + Heavy) opens crouching block!
          if (dirToOpponent > 0) input.right = true;
          else input.left = true;
          input.heavyAttack = true;
          return input;
        }
      }

      const roll = Math.random();
      if (roll < profile.aggression) {
        const atkRoll = Math.random();
        const specialCost = self.stats.moves.special?.energyCost ?? 40;
        if (atkRoll < 0.38) {
          input.lightAttack = true;
        } else if (atkRoll < 0.58) {
          input.down = true;
          input.lightAttack = true;
        } else if (atkRoll < 0.74) {
          input.heavyAttack = true;
        } else if (atkRoll < 0.88) {
          input.down = true;
          input.heavyAttack = true; // Launcher!
        } else if (self.energy >= specialCost) {
          input.special = true;
        } else {
          input.lightAttack = true;
        }
        return input;
      } else if (dist < preferred.min) {
        // Micro-step back to ideal footsie spacing
        this.moveIntent = (-dirToOpponent) as -1 | 1;
        this.moveIntentTicks = 10;
      } else {
        // Jump-in mixup occasionally
        if (Math.random() < 0.2) {
          input.up = true;
          if (dirToOpponent > 0) input.right = true;
          else input.left = true;
          return input;
        }
        this.moveIntent = 0;
        this.moveIntentTicks = 6;
      }
    } else {
      // Approach opponent
      if (dist > 160 && Math.random() < 0.35) {
        input.dodge = true;
        if (dirToOpponent > 0) input.right = true;
        else input.left = true;
        return input;
      }
      this.moveIntent = dirToOpponent;
      this.moveIntentTicks = 12;
    }

    this.applyMovementIntent(input);
    return input;
  }

  private applyMovementIntent(input: FighterInputState): void {
    if (this.moveIntentTicks > 0) {
      this.moveIntentTicks--;
      if (this.moveIntent === -1) input.left = true;
      else if (this.moveIntent === 1) input.right = true;
    }
  }
}
