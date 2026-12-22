// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
import {
  AttackMoveData,
  AttackType,
  Box,
  Direction,
  FighterActionState,
  FighterInputState,
  FighterStats,
  WorldBox
} from './Types';
import { HitboxSystem } from './HitboxSystem';
import { FighterStateMachine } from './FighterState';
import { ArenaDefinition } from '../arenas/neon09';
import { soundSystem } from '../core/SoundSystem';
import { effectsManager } from '../rendering/EffectsManager';

// Configurable defensive timing constants (Prompt 1)
export const PARRY_WINDOW_TICKS = 6;
export const THROW_TECH_WINDOW_TICKS = 10;
export const MAX_GUARD_GAUGE = 100;

export class Fighter {
  public id: string;
  public playerIndex: 1 | 2;
  public stats: FighterStats;

  // Position & Physics
  public x: number;
  public y: number;
  public vx: number = 0;
  public vy: number = 0;
  public direction: Direction;
  public isGrounded: boolean = true;

  // Health & Resource
  public health: number;
  public energy: number = 0;
  public maxEnergy: number = 100;
  public roundsWon: number = 0;

  // Combat State Machine
  public state: FighterActionState = FighterActionState.IDLE;
  public stateTick: number = 0;

  // Current Attack Lifecycle
  public currentMove: AttackMoveData | null = null;
  public moveTick: number = 0;
  public hasHitTarget: boolean = false;

  // Defense & Parry
  public parrySuccessTicks: number = 0;
  public isBlocking: boolean = false;
  public blockstunTicks: number = 0;
  public guardGauge: number = 0; // 0..100: builds on block, decays over time, shatters at 100!
  public hitstunDuration: number = 20;
  public superArmorAvailable: boolean = false;
  public airJumpsRemaining: number = 0;
  public throwTechWindowTicks: number = 0;
  public landingRecoveryTicks: number = 0;
  private prevUpPressed: boolean = false;

  // Combo & Scaling
  public comboHitsReceived: number = 0;
  public comboDamageReceived: number = 0;
  public comboTickTimer: number = 0;
  public comboUniqueMoves: Set<string> = new Set();
  public comboMoveCounts: Record<string, number> = {};
  public comboMoveHistory: string[] = [];
  public comboAirHitsReceived: number = 0;
  public comboStyleScore: number = 0;
  public comboRank: string = '';
  public airAttacksUsedThisJump: number = 0;
  public lastComboSummary: {
    hits: number;
    damage: number;
    rank: string;
    interrupted: boolean;
    displayTicks: number;
  } | null = null;

  // Match Statistics
  public maxComboDealt: number = 0;
  public totalDamageDealt: number = 0;
  public parriesLanded: number = 0;
  public counterHitsLanded: number = 0;
  public ultimatesUsed: number = 0;

  // Callbacks
  public onUltimateActivated?: (fighter: Fighter, move: AttackMoveData) => void;

  // Input Buffering & Animation States
  public bufferedAttack: AttackType | null = null;
  public bufferedAttackTicks: number = 0;
  public crouchTransition: number = 0; // 0.0 (standing) to 1.0 (fully crouched)
  public hitReactionType: 'light' | 'heavy' | 'crouch' | 'air' = 'light';
  public landingSquashTicks: number = 0;
  public attackChainStep: number = 0;

  // Burst / Ruptura
  public burstShockwaveActive: boolean = false;
  public burstRadius: number = 0;

  // Visual cues
  public flashTicks: number = 0;
  public flashColor: string = '';

  constructor(playerIndex: 1 | 2, stats: FighterStats, startX: number, startY: number, initialDir: Direction) {
    this.playerIndex = playerIndex;
    this.id = `${stats.id}_p${playerIndex}`;
    this.stats = stats;
    this.x = startX;
    this.y = startY;
    this.direction = initialDir;
    this.health = stats.maxHealth;
  }

  public resetRound(startX: number, startY: number, initialDir: Direction): void {
    this.x = startX;
    this.y = startY;
    this.vx = 0;
    this.vy = 0;
    this.direction = initialDir;
    this.isGrounded = true;
    this.health = this.stats.maxHealth;
    this.state = FighterActionState.IDLE;
    this.stateTick = 0;
    this.currentMove = null;
    this.moveTick = 0;
    this.hasHitTarget = false;
    this.isBlocking = false;
    this.blockstunTicks = 0;
    this.guardGauge = 0;
    this.hitstunDuration = 20;
    this.superArmorAvailable = false;
    this.airJumpsRemaining = this.stats.id === 'phase' ? 1 : 0;
    this.throwTechWindowTicks = 0;
    this.landingRecoveryTicks = 0;
    this.prevUpPressed = false;
    this.parrySuccessTicks = 0;
    this.comboHitsReceived = 0;
    this.comboDamageReceived = 0;
    this.comboTickTimer = 0;
    this.comboUniqueMoves.clear();
    this.comboMoveCounts = {};
    this.comboMoveHistory = [];
    this.comboAirHitsReceived = 0;
    this.comboStyleScore = 0;
    this.comboRank = '';
    this.airAttacksUsedThisJump = 0;
    this.lastComboSummary = null;
    this.bufferedAttack = null;
    this.bufferedAttackTicks = 0;
    this.crouchTransition = 0;
    this.hitReactionType = 'light';
    this.landingSquashTicks = 0;
    this.attackChainStep = 0;
    this.burstShockwaveActive = false;
    this.burstRadius = 0;
    this.flashTicks = 0;
  }

  public resetMatchStats(): void {
    this.maxComboDealt = 0;
    this.totalDamageDealt = 0;
    this.parriesLanded = 0;
    this.counterHitsLanded = 0;
    this.ultimatesUsed = 0;
  }

  public registerComboHitReceived(moveId: string, damage: number, isCounter: boolean, isAir: boolean, isUltimate: boolean, moveLabel?: string): void {
    const isNewMove = !this.comboUniqueMoves.has(moveId);
    this.comboUniqueMoves.add(moveId);
    this.comboMoveCounts[moveId] = (this.comboMoveCounts[moveId] || 0) + 1;
    if (moveLabel) {
      this.comboMoveHistory.push(moveLabel);
      if (this.comboMoveHistory.length > 6) this.comboMoveHistory.shift();
    }
    if (isAir) this.comboAirHitsReceived++;

    let points = isNewMove ? 25 : 8;
    if (isCounter) points += 20;
    if (isAir) points += 15;
    if (isUltimate) points += 45;
    if (damage >= 120) points += 10;
    this.comboStyleScore += points;
    this.comboRank = this.computeStyleRank(this.comboHitsReceived, this.comboStyleScore);
  }

  public finalizeComboState(interrupted: boolean): void {
    if (this.comboHitsReceived >= 2) {
      this.lastComboSummary = {
        hits: this.comboHitsReceived,
        damage: this.comboDamageReceived,
        rank: this.comboRank || 'C',
        interrupted,
        displayTicks: 90
      };
    }
    this.comboHitsReceived = 0;
    this.comboDamageReceived = 0;
    this.comboTickTimer = 0;
    this.comboUniqueMoves.clear();
    this.comboMoveCounts = {};
    this.comboMoveHistory = [];
    this.comboAirHitsReceived = 0;
    this.comboStyleScore = 0;
    this.comboRank = '';
  }

  private computeStyleRank(hits: number, score: number): string {
    if (hits < 2) return '';
    if (score >= 165 || hits >= 8) return 'NULL//S';
    if (score >= 120 || hits >= 6) return 'SS';
    if (score >= 85 || hits >= 5) return 'S';
    if (score >= 60 || hits >= 4) return 'A';
    if (score >= 40 || hits >= 3) return 'B';
    return 'C';
  }

  /**
   * Returns current active hurtbox based on state
   */
  public getHurtbox(): Box {
    if (this.state === FighterActionState.CROUCH || this.crouchTransition > 0.4) {
      return { x: -18, y: -42, width: 36, height: 42 };
    }
    if (!this.isGrounded) {
      return { x: -15, y: -54, width: 30, height: 48 };
    }
    return { x: -16, y: -64, width: 32, height: 64 };
  }

  public getWorldHurtbox(): WorldBox {
    return HitboxSystem.toWorldBox(this.getHurtbox(), this.x, this.y, this.direction);
  }

  /**
   * Returns active attack world hitbox if move is in active window
   */
  public getActiveWorldHitbox(): WorldBox | null {
    if (this.state !== FighterActionState.ATTACK_ACTIVE || !this.currentMove) {
      return null;
    }
    return HitboxSystem.toWorldBox(this.currentMove.hitbox, this.x, this.y, this.direction);
  }

  /**
   * Main 60Hz tick update
   */
  public updateTick(input: FighterInputState, opponent: Fighter, arena: ArenaDefinition): void {
    this.stateTick++;

    // Input buffer decay
    if (this.bufferedAttackTicks > 0) {
      this.bufferedAttackTicks--;
      if (this.bufferedAttackTicks <= 0) {
        this.bufferedAttack = null;
      }
    }

    if (this.flashTicks > 0) {
      this.flashTicks--;
    }

    if (this.landingSquashTicks > 0) {
      this.landingSquashTicks--;
    }

    if (this.blockstunTicks > 0) {
      this.blockstunTicks--;
    }

    // Guard gauge decays naturally when not actively blocking or in blockstun
    if (this.guardGauge > 0 && this.blockstunTicks <= 0 && this.state !== FighterActionState.BLOCK && !this.isBlocking) {
      this.guardGauge = Math.max(0, this.guardGauge - 0.35);
    }

    if (this.throwTechWindowTicks > 0) {
      this.throwTechWindowTicks--;
    }
    if (input.throw || (input.lightAttack && input.heavyAttack)) {
      this.throwTechWindowTicks = THROW_TECH_WINDOW_TICKS;
    }

    if (this.landingRecoveryTicks > 0) {
      this.landingRecoveryTicks--;
    }

    if (this.lastComboSummary && this.lastComboSummary.displayTicks > 0) {
      this.lastComboSummary.displayTicks--;
      if (this.lastComboSummary.displayTicks <= 0) {
        this.lastComboSummary = null;
      }
    }

    if (this.comboTickTimer > 0) {
      this.comboTickTimer--;
      if (this.comboTickTimer <= 0) {
        this.finalizeComboState(false);
      }
    }

    // Facing logic (only auto-face in non-committal ground/air states)
    if (
      this.state === FighterActionState.IDLE ||
      this.state === FighterActionState.WALK_FORWARD ||
      this.state === FighterActionState.WALK_BACKWARD ||
      this.state === FighterActionState.CROUCH
    ) {
      if (this.x < opponent.x) {
        this.direction = 1;
      } else if (this.x > opponent.x) {
        this.direction = -1;
      }
    }

    // State machine updates
    switch (this.state) {
      case FighterActionState.IDLE:
      case FighterActionState.WALK_FORWARD:
      case FighterActionState.WALK_BACKWARD:
      case FighterActionState.CROUCH:
        this.handleNeutralGround(input, opponent);
        break;

      case FighterActionState.JUMP:
        this.handleAirborne(input);
        break;

      case FighterActionState.ATTACK_STARTUP:
        this.handleAttackStartup(input, opponent, arena);
        break;

      case FighterActionState.ATTACK_ACTIVE:
        this.handleAttackActive(input);
        break;

      case FighterActionState.ATTACK_RECOVERY:
        this.handleAttackRecovery(input);
        break;

      case FighterActionState.BLOCK:
        this.handleBlock(input);
        break;

      case FighterActionState.PARRY:
        this.handleParry(input);
        break;

      case FighterActionState.PARRY_RECOVERY:
        if (this.stateTick >= 14) {
          this.transitionTo(FighterActionState.IDLE);
        }
        break;

      case FighterActionState.DODGE:
        this.handleDodge();
        break;

      case FighterActionState.HITSTUN:
        this.handleHitstun(input);
        break;

      case FighterActionState.KNOCKDOWN:
        if (this.stateTick >= 28) {
          this.transitionTo(FighterActionState.WAKEUP);
        }
        break;

      case FighterActionState.WAKEUP:
        if (this.stateTick >= 12) {
          this.transitionTo(FighterActionState.IDLE);
        }
        break;

      case FighterActionState.BURST:
        this.handleBurst();
        break;

      case FighterActionState.KNOCKOUT:
      case FighterActionState.VICTORY:
        // Decelerate
        this.vx *= 0.85;
        break;
    }

    // Apply physics velocity
    this.x += this.vx;
    this.y += this.vy;

    // Apply gravity if in the air
    if (this.y < arena.groundY || this.vy < 0) {
      this.vy += this.stats.gravity;
      this.isGrounded = false;
    }

    // Floor landing check
    if (this.y >= arena.groundY) {
      this.y = arena.groundY;
      this.vy = 0;
      if (!this.isGrounded) {
        this.isGrounded = true;
        this.airJumpsRemaining = this.stats.id === 'phase' ? 1 : 0;
        this.airAttacksUsedThisJump = 0;
        this.landingSquashTicks = 6;
        soundSystem.playSfx('land');
        effectsManager.spawnDustCloud(this.x, this.y, 0, 5);
        // Whiffing an Air Down dive strike incurs brief landing recovery risk
        if (this.currentMove?.type === AttackType.AERIAL_DOWN && !this.hasHitTarget) {
          this.landingRecoveryTicks = 8;
          this.currentMove = null;
          this.moveTick = 0;
          this.transitionTo(FighterActionState.PARRY_RECOVERY);
          this.stateTick = 6; // 8 ticks remaining until 14
        } else if (this.state === FighterActionState.JUMP) {
          this.transitionTo(FighterActionState.IDLE);
        }
      }
    }

    // Arena horizontal bounds check & Wall Bounce Impact
    if (this.x <= arena.minX) {
      this.x = arena.minX;
      if (this.vx < -4.2 && (this.state === FighterActionState.HITSTUN || this.state === FighterActionState.KNOCKDOWN)) {
        // High-velocity wall bounce against left forcefield
        this.vx = Math.abs(this.vx) * 0.45;
        this.vy = -3.2;
        this.isGrounded = false;
        this.flashTicks = 8;
        this.flashColor = '#ff0055';
        soundSystem.playSfx('wall_impact');
        effectsManager.spawnWallBounce(arena.minX, this.y - 30, '#ff0055');
      } else if (this.vx < 0) {
        this.vx = 0;
      }
    } else if (this.x >= arena.maxX) {
      this.x = arena.maxX;
      if (this.vx > 4.2 && (this.state === FighterActionState.HITSTUN || this.state === FighterActionState.KNOCKDOWN)) {
        // High-velocity wall bounce against right forcefield
        this.vx = -Math.abs(this.vx) * 0.45;
        this.vy = -3.2;
        this.isGrounded = false;
        this.flashTicks = 8;
        this.flashColor = '#ff0055';
        soundSystem.playSfx('wall_impact');
        effectsManager.spawnWallBounce(arena.maxX, this.y - 30, '#ff0055');
      } else if (this.vx > 0) {
        this.vx = 0;
      }
    }

    // Biomechanical crouch transition interpolation (updated after state machine passes)
    if (this.state === FighterActionState.CROUCH) {
      this.crouchTransition = Math.min(1.0, this.crouchTransition + 0.34);
    } else {
      this.crouchTransition = Math.max(0.0, this.crouchTransition - 0.25);
    }

    this.prevUpPressed = input.up;
  }

  private handleNeutralGround(input: FighterInputState, _opponent: Fighter): void {
    // Check Ultimate / Overdrive trigger (100 energy)
    if (
      (input.ultimate || (input.special && input.heavyAttack) || this.bufferedAttack === AttackType.ULTIMATE) &&
      FighterStateMachine.canAttack(this.state)
    ) {
      if (this.stats.moves.ultimate && this.energy >= this.stats.moves.ultimate.energyCost) {
        this.bufferedAttack = null;
        this.startAttack(this.stats.moves.ultimate);
        return;
      }
    }

    // Check Burst trigger (E / Space button)
    if (input.burst && FighterStateMachine.canBurst(this.state) && this.energy >= 50) {
      this.triggerBurst();
      return;
    }

    // Check Dodge (Shift / dodge key)
    if (input.dodge && FighterStateMachine.canDodge(this.state)) {
      this.startDodge(input);
      return;
    }

    // CROUCH STANCE HANDLING
    if (this.state === FighterActionState.CROUCH) {
      // Crouch Defense
      if (input.blockParry) {
        this.isBlocking = true;
      } else {
        this.isBlocking = false;
      }

      // Crouch Special Attack
      if (input.special || this.bufferedAttack === AttackType.SPECIAL) {
        if (this.stats.moves.special && this.energy >= this.stats.moves.special.energyCost) {
          this.bufferedAttack = null;
          this.startAttack(this.stats.moves.special);
          return;
        }
      }

      // Crouch Heavy Attack
      if (input.heavyAttack || this.bufferedAttack === AttackType.HEAVY || this.bufferedAttack === AttackType.CROUCH_HEAVY) {
        const crouchHeavy = this.stats.moves.crouch_heavy || this.stats.moves.heavy;
        if (crouchHeavy) {
          this.bufferedAttack = null;
          this.startAttack(crouchHeavy);
          return;
        }
      }

      // Crouch Light Attack
      if (input.lightAttack || this.bufferedAttack === AttackType.LIGHT || this.bufferedAttack === AttackType.CROUCH_LIGHT) {
        const crouchLight = this.stats.moves.crouch_light || this.stats.moves.light;
        if (crouchLight) {
          this.bufferedAttack = null;
          this.startAttack(crouchLight);
          return;
        }
      }

      // Check if continuing to hold crouch
      if (input.down && this.isGrounded) {
        this.vx *= 0.6;
        if (Math.abs(this.vx) < 0.2) this.vx = 0;
        return;
      } else {
        // Release crouch -> return to idle and allow immediate transitions (e.g. into jump or walk)
        this.isBlocking = false;
        this.transitionTo(FighterActionState.IDLE);
      }
    }

    // STANDING NEUTRAL COMMANDS
    // Check Throw trigger (KeyV / KeyB OR Light + Heavy together)
    if ((input.throw || (input.lightAttack && input.heavyAttack)) && FighterStateMachine.canAttack(this.state) && this.isGrounded) {
      this.startAttack({
        id: `${this.stats.id}_throw`,
        name: 'Agarrão Tático',
        type: AttackType.THROW,
        startupTicks: 6,
        activeTicks: 4,
        recoveryTicks: 18,
        damage: 115,
        energyGain: 12,
        energyCost: 0,
        hitstunTicks: 24,
        blockstunTicks: 0,
        knockbackX: 8.5,
        knockbackY: -4.2,
        hitbox: { x: 14, y: -50, width: 32, height: 42 },
        unblockable: true,
        isThrow: true,
        sfx: 'throw_grab'
      });
      return;
    }

    // Check Block / Parry (T / L key)
    if (input.blockParry && FighterStateMachine.canDefend(this.state)) {
      this.startParry();
      return;
    }

    // Check Special Attack (R / U key)
    if ((input.special || this.bufferedAttack === AttackType.SPECIAL) && FighterStateMachine.canAttack(this.state)) {
      if (this.stats.moves.special && this.energy >= this.stats.moves.special.energyCost) {
        this.bufferedAttack = null;
        this.startAttack(this.stats.moves.special);
        return;
      }
    }

    // Check Standing Command Overhead (Forward + Heavy -> hits crouching blockers!)
    const pressingForward = (this.direction === 1 && input.right) || (this.direction === -1 && input.left);
    if (pressingForward && input.heavyAttack && FighterStateMachine.canAttack(this.state) && this.isGrounded) {
      this.bufferedAttack = null;
      this.startAttack({
        id: `${this.stats.id}_overhead`,
        name: 'Quebra-Guarda Alto',
        type: AttackType.OVERHEAD,
        startupTicks: 17,
        activeTicks: 5,
        recoveryTicks: 16,
        damage: 98,
        energyGain: 12,
        energyCost: 0,
        hitstunTicks: 22,
        blockstunTicks: 12,
        knockbackX: 5.5,
        knockbackY: 0,
        hitbox: { x: 20, y: -54, width: 44, height: 44 },
        hitHeight: 'overhead',
        lungeSpeed: 3.2,
        canCancelInto: [AttackType.SPECIAL, AttackType.ULTIMATE],
        sfx: 'sword_heavy'
      });
      return;
    }

    // Check Heavy Attack (G / K key)
    if ((input.heavyAttack || this.bufferedAttack === AttackType.HEAVY) && FighterStateMachine.canAttack(this.state)) {
      if (this.stats.moves.heavy) {
        this.bufferedAttack = null;
        this.startAttack(this.stats.moves.heavy);
        return;
      }
    }

    // Check Light Attack (F / J key)
    if ((input.lightAttack || this.bufferedAttack === AttackType.LIGHT) && FighterStateMachine.canAttack(this.state)) {
      if (this.stats.moves.light) {
        this.bufferedAttack = null;
        this.startAttack(this.stats.moves.light);
        return;
      }
    }

    // Jump
    if (input.up && this.isGrounded) {
      this.vy = this.stats.jumpVelocity;
      let jumpHDir = 0;
      if (input.left) jumpHDir -= 1;
      if (input.right) jumpHDir += 1;
      this.vx = jumpHDir * (this.stats.walkSpeed * 0.85);
      this.isGrounded = false;
      soundSystem.playSfx('jump');
      effectsManager.spawnDustCloud(this.x, this.y, jumpHDir, 4);
      this.transitionTo(FighterActionState.JUMP);
      return;
    }

    // Crouch enter
    if (input.down && this.isGrounded) {
      this.vx *= 0.6;
      if (Math.abs(this.vx) < 0.2) this.vx = 0;
      this.transitionTo(FighterActionState.CROUCH);
      return;
    }

    // Walk Forward / Backward
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    if (moveDir !== 0) {
      this.vx = moveDir * this.stats.walkSpeed;
      const isMovingForward = (moveDir === 1 && this.direction === 1) || (moveDir === -1 && this.direction === -1);
      this.transitionTo(isMovingForward ? FighterActionState.WALK_FORWARD : FighterActionState.WALK_BACKWARD);
    } else {
      this.vx *= 0.55;
      if (Math.abs(this.vx) < 0.1) this.vx = 0;
      this.transitionTo(FighterActionState.IDLE);
    }
  }

  private handleAirborne(input: FighterInputState): void {
    // PHASE Passive: Mid-air dimensional double-jump
    if (input.up && !this.prevUpPressed && this.airJumpsRemaining > 0 && !this.currentMove) {
      this.airJumpsRemaining--;
      this.vy = this.stats.jumpVelocity * 0.9;
      let jumpHDir = 0;
      if (input.left) jumpHDir -= 1;
      if (input.right) jumpHDir += 1;
      if (jumpHDir !== 0) {
        this.vx = jumpHDir * this.stats.walkSpeed * 1.1;
      }
      soundSystem.playSfx('dimensional_shift');
      effectsManager.spawnElectricDischarge(this.x, this.y - 10, this.stats.energyColor);
      return;
    }

    // Air attacks: Down + Attack = Dive Jump-In (AERIAL_DOWN), Heavy = Air Finisher, Light = Air Light
    const maxAirAttacks = this.stats.id === 'phase' ? 3 : 2;
    if (!this.currentMove && this.airAttacksUsedThisJump < maxAirAttacks) {
      if (input.down && (input.lightAttack || input.heavyAttack)) {
        this.airAttacksUsedThisJump++;
        this.vy = Math.max(this.vy, 4.5);
        this.vx = this.direction * Math.max(Math.abs(this.vx), 3.6);
        this.startAttack({
          id: `${this.stats.id}_aerial_down`,
          name: 'Ataque Descendente',
          type: AttackType.AERIAL_DOWN,
          startupTicks: 7,
          activeTicks: 10,
          recoveryTicks: 14,
          damage: 105,
          energyGain: 12,
          energyCost: 0,
          hitstunTicks: 24,
          blockstunTicks: 14,
          knockbackX: 5.2,
          knockbackY: 3.5,
          hitbox: { x: 10, y: -14, width: 42, height: 46 },
          hitHeight: 'overhead',
          canCancelInto: [AttackType.SPECIAL],
          sfx: 'sword_heavy'
        });
        return;
      }
      if (input.heavyAttack && this.stats.moves.aerial_heavy) {
        this.airAttacksUsedThisJump++;
        this.startAttack(this.stats.moves.aerial_heavy);
        return;
      }
      if (input.lightAttack && this.stats.moves.aerial) {
        this.airAttacksUsedThisJump++;
        this.startAttack(this.stats.moves.aerial);
        return;
      }
    }

    // Air steering
    if (input.left) {
      this.vx = Math.max(this.vx - 0.25, -this.stats.walkSpeed * 0.85);
    } else if (input.right) {
      this.vx = Math.min(this.vx + 0.25, this.stats.walkSpeed * 0.85);
    }
  }

  public startAttack(move: AttackMoveData): void {
    this.currentMove = move;
    this.moveTick = 0;
    this.hasHitTarget = false;
    this.superArmorAvailable = Boolean(move.hasSuperArmor);
    this.energy = Math.max(0, this.energy - move.energyCost);
    this.transitionTo(FighterActionState.ATTACK_STARTUP);

    if (move.isUltimate) {
      this.ultimatesUsed++;
      this.flashTicks = 16;
      this.flashColor = this.stats.energyColor;
      if (this.onUltimateActivated) {
        this.onUltimateActivated(this, move);
      }
    }

    // Initial slight step on ground attacks
    if (this.isGrounded) {
      this.vx = this.direction * (move.lungeSpeed !== undefined ? move.lungeSpeed * 0.35 : 1.5);
    }
  }

  private bufferComboInput(input: FighterInputState): void {
    if (input.ultimate || (input.special && input.heavyAttack)) {
      this.bufferedAttack = AttackType.ULTIMATE;
      this.bufferedAttackTicks = 12;
    } else if (input.special) {
      this.bufferedAttack = AttackType.SPECIAL;
      this.bufferedAttackTicks = 10;
    } else if (input.heavyAttack) {
      this.bufferedAttack = AttackType.HEAVY;
      this.bufferedAttackTicks = 10;
    } else if (input.lightAttack) {
      this.bufferedAttack = AttackType.LIGHT;
      this.bufferedAttackTicks = 10;
    }
  }

  private handleAttackStartup(input: FighterInputState, opponent: Fighter, arena: ArenaDefinition): void {
    if (!this.currentMove) {
      this.transitionTo(this.isGrounded ? FighterActionState.IDLE : FighterActionState.JUMP);
      return;
    }

    this.bufferComboInput(input);
    this.vx *= 0.8;
    this.moveTick++;

    if (this.moveTick >= this.currentMove.startupTicks) {
      this.moveTick = 0;

      // PHASE Ultimate: Blink behind opponent right as attack activates!
      if (this.currentMove.id === 'phase_ultimate') {
        const targetX = opponent.x + opponent.direction * 38;
        this.x = Math.max(arena.minX + 10, Math.min(arena.maxX - 10, targetX));
        this.direction = this.x <= opponent.x ? 1 : -1;
        effectsManager.spawnElectricDischarge(this.x, this.y - 30, this.stats.energyColor);
        soundSystem.playSfx('dimensional_shift');
      } else if (this.currentMove.lungeSpeed !== undefined && this.isGrounded) {
        this.vx = this.direction * this.currentMove.lungeSpeed;
      }

      // Swing whoosh SFX on active transition so player hears attacks coming
      const isHeavySwing =
        this.currentMove.type === AttackType.HEAVY ||
        this.currentMove.type === AttackType.CROUCH_HEAVY ||
        this.currentMove.type === AttackType.AERIAL_HEAVY ||
        this.currentMove.type === AttackType.SPECIAL ||
        this.currentMove.type === AttackType.ULTIMATE;
      soundSystem.playSfx(isHeavySwing ? 'whoosh_heavy' : 'whoosh_light');

      this.transitionTo(FighterActionState.ATTACK_ACTIVE);
    }
  }

  private tryComboCancel(input: FighterInputState): boolean {
    if (!this.hasHitTarget || !this.currentMove) return false;

    // Launcher jump-cancel into aerial chase!
    if (this.currentMove.jumpCancelOnHit && input.up && this.isGrounded) {
      this.currentMove = null;
      this.moveTick = 0;
      this.vy = this.stats.jumpVelocity * 1.05;
      this.vx = this.direction * this.stats.walkSpeed * 1.15;
      this.isGrounded = false;
      soundSystem.playSfx('jump');
      effectsManager.spawnDustCloud(this.x, this.y, this.direction, 5);
      this.transitionTo(FighterActionState.JUMP);
      return true;
    }

    // PHASE Signature Route: Dodge-Cancel from Heavy / Launcher on hit for dimensional pressure!
    if (
      this.stats.id === 'phase' &&
      input.dodge &&
      this.isGrounded &&
      (this.currentMove.type === AttackType.HEAVY || this.currentMove.type === AttackType.CROUCH_HEAVY)
    ) {
      this.currentMove = null;
      this.moveTick = 0;
      this.startDodge(input);
      return true;
    }

    if (!this.currentMove.canCancelInto) return false;

    // Air Light -> Air Heavy Finisher cancel!
    const wantsHeavy = input.heavyAttack || (this.bufferedAttack === AttackType.HEAVY && this.bufferedAttackTicks > 0);
    if (
      !this.isGrounded &&
      this.currentMove.canCancelInto.includes(AttackType.AERIAL_HEAVY) &&
      wantsHeavy &&
      this.stats.moves.aerial_heavy
    ) {
      this.bufferedAttack = null;
      this.bufferedAttackTicks = 0;
      this.airAttacksUsedThisJump++;
      this.startAttack(this.stats.moves.aerial_heavy);
      return true;
    }

    const wantsUltimate =
      Boolean(input.ultimate) ||
      (input.special && input.heavyAttack) ||
      (this.bufferedAttack === AttackType.ULTIMATE && this.bufferedAttackTicks > 0);
    if (
      this.currentMove.canCancelInto.includes(AttackType.ULTIMATE) &&
      wantsUltimate &&
      this.stats.moves.ultimate &&
      this.energy >= this.stats.moves.ultimate.energyCost
    ) {
      this.bufferedAttack = null;
      this.bufferedAttackTicks = 0;
      this.startAttack(this.stats.moves.ultimate);
      return true;
    }

    // Light -> Crouch Heavy (Launcher) cancel when holding Down + Heavy!
    if (
      input.down &&
      this.isGrounded &&
      this.currentMove.canCancelInto.includes(AttackType.CROUCH_HEAVY) &&
      wantsHeavy &&
      this.stats.moves.crouch_heavy
    ) {
      this.bufferedAttack = null;
      this.bufferedAttackTicks = 0;
      this.attackChainStep++;
      this.startAttack(this.stats.moves.crouch_heavy);
      return true;
    }

    if (this.currentMove.canCancelInto.includes(AttackType.HEAVY) && wantsHeavy && this.stats.moves.heavy) {
      this.bufferedAttack = null;
      this.bufferedAttackTicks = 0;
      this.attackChainStep++;
      this.startAttack(this.stats.moves.heavy);
      return true;
    }

    // Rapid 2-hit Light Target Chain (Jab -> Follow-up Kick/Reverse Slash!)
    const wantsLight = input.lightAttack || (this.bufferedAttack === AttackType.LIGHT && this.bufferedAttackTicks > 0);
    if (
      this.currentMove.type === AttackType.LIGHT &&
      this.attackChainStep === 0 &&
      wantsLight &&
      this.stats.moves.light
    ) {
      this.bufferedAttack = null;
      this.bufferedAttackTicks = 0;
      this.attackChainStep = 1;
      this.startAttack(this.stats.moves.light);
      return true;
    }

    const wantsSpecial = input.special || (this.bufferedAttack === AttackType.SPECIAL && this.bufferedAttackTicks > 0);
    if (
      this.currentMove.canCancelInto.includes(AttackType.SPECIAL) &&
      wantsSpecial &&
      this.stats.moves.special &&
      this.energy >= this.stats.moves.special.energyCost
    ) {
      this.bufferedAttack = null;
      this.bufferedAttackTicks = 0;
      this.startAttack(this.stats.moves.special);
      return true;
    }

    return false;
  }

  private handleAttackActive(input: FighterInputState): void {
    if (!this.currentMove) {
      this.transitionTo(this.isGrounded ? FighterActionState.IDLE : FighterActionState.JUMP);
      return;
    }

    this.bufferComboInput(input);
    this.vx *= 0.85;
    this.moveTick++;

    // Check hit-cancel windows (supports buffered inputs for flawless combo linking)
    if (this.tryComboCancel(input)) {
      return;
    }

    if (this.moveTick >= this.currentMove.activeTicks) {
      this.moveTick = 0;
      this.superArmorAvailable = false;
      this.transitionTo(FighterActionState.ATTACK_RECOVERY);
    }
  }

  private handleAttackRecovery(input: FighterInputState): void {
    if (!this.currentMove) {
      this.transitionTo(this.isGrounded ? FighterActionState.IDLE : FighterActionState.JUMP);
      return;
    }

    this.bufferComboInput(input);
    this.vx *= 0.8;
    this.moveTick++;

    // Hit-cancel window during early recovery (first 6 ticks)
    if (this.moveTick <= 6 && this.tryComboCancel(input)) {
      return;
    }

    if (this.moveTick >= this.currentMove.recoveryTicks) {
      this.currentMove = null;
      this.moveTick = 0;
      this.superArmorAvailable = false;
      this.attackChainStep = 0;
      this.transitionTo(this.isGrounded ? FighterActionState.IDLE : FighterActionState.JUMP);
    }
  }

  private startParry(): void {
    this.transitionTo(FighterActionState.PARRY);
    this.vx = 0;
    this.stateTick = 0;
  }

  private handleParry(input: FighterInputState): void {
    // Active parry window controlled by single configurable constant (default: 6 ticks)
    if (this.stateTick > PARRY_WINDOW_TICKS) {
      if (input.blockParry) {
        // Holding defense turns into guard block
        this.transitionTo(FighterActionState.BLOCK);
      } else {
        // Whiffed parry tap -> vulnerable parry recovery (punishable!)
        this.transitionTo(FighterActionState.PARRY_RECOVERY);
      }
    }
  }

  private handleBlock(input: FighterInputState): void {
    this.vx *= 0.7;
    // Maintain block while in blockstun or while holding block
    if (!input.blockParry && this.blockstunTicks <= 0) {
      this.isBlocking = false;
      this.transitionTo(FighterActionState.IDLE);
    }
  }

  private startDodge(input: FighterInputState): void {
    this.transitionTo(FighterActionState.DODGE);
    let dodgeDir: Direction = this.direction;
    if (input.left && !input.right) {
      dodgeDir = -1;
    } else if (input.right && !input.left) {
      dodgeDir = 1;
    }
    const isPhase = this.stats.id === 'phase';
    this.vx = dodgeDir * (this.stats.walkSpeed * (isPhase ? 2.85 : 2.1));
    soundSystem.playSfx(isPhase ? 'dimensional_shift' : 'dash');
    if (isPhase) {
      effectsManager.spawnElectricDischarge(this.x, this.y - 30, this.stats.energyColor);
    } else {
      effectsManager.spawnDustCloud(this.x, this.y, dodgeDir, 6);
    }
  }

  private handleDodge(): void {
    this.vx *= 0.9;
    const dodgeDuration = this.stats.id === 'phase' ? 13 : 16;
    if (this.stateTick >= dodgeDuration) {
      this.transitionTo(FighterActionState.IDLE);
    }
  }

  private handleHitstun(input: FighterInputState): void {
    this.vx *= 0.88;

    // Burst breakout in hitstun costs 65 energy (high-stakes defensive risk, not a free escape)
    if (input.burst && this.energy >= 65) {
      this.triggerBurst(65);
      return;
    }

    // Dynamic hitstun duration based on the move that connected
    if (this.stateTick >= this.hitstunDuration) {
      this.hitstunDuration = 20;
      this.transitionTo(this.isGrounded ? FighterActionState.IDLE : FighterActionState.JUMP);
    }
  }

  public triggerBurst(cost: number = 50): void {
    if (this.comboHitsReceived >= 2) {
      this.finalizeComboState(true);
    }
    this.energy = Math.max(0, this.energy - cost);
    this.burstShockwaveActive = true;
    this.burstRadius = 20;
    this.transitionTo(FighterActionState.BURST);
    this.vx = 0;
    this.vy = 0;
    this.flashTicks = 12;
    this.flashColor = '#ffffff';
  }

  private handleBurst(): void {
    this.burstRadius += 10;
    if (this.stateTick >= 18) {
      this.burstShockwaveActive = false;
      this.transitionTo(FighterActionState.IDLE);
    }
  }

  public applyDamage(amount: number): void {
    this.health = Math.max(0, this.health - amount);
    this.comboHitsReceived++;
    this.comboDamageReceived += amount;
    this.comboTickTimer = 75; // 1.25s reset window
    if (this.health <= 0) {
      this.transitionTo(FighterActionState.KNOCKOUT);
    }
  }

  public gainEnergy(amount: number): void {
    this.energy = Math.min(this.maxEnergy, this.energy + amount);
  }

  public transitionTo(newState: FighterActionState): void {
    this.state = newState;
    this.stateTick = 0;
  }
}
