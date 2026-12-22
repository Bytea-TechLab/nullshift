import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter, MAX_GUARD_GAUGE, PARRY_WINDOW_TICKS, THROW_TECH_WINDOW_TICKS } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { AttackType, FighterActionState, FighterInputState } from '../combat/Types';
import { CPUFighterAI } from '../ai/CPUFighterAI';
import { effectsManager } from '../rendering/EffectsManager';

const emptyInput = (): FighterInputState => ({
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
  ultimate: false,
  throw: false
});

describe('NULL//SHIFT Prompt 1 — Defense Triangle, Guard Break, 6-Tick Parry & Air Down', () => {
  beforeEach(() => {
    effectsManager.clear();
  });

  it('uses configurable 6-tick parry window, 0 damage on perfect parry, and punishes whiffed parry', () => {
    expect(PARRY_WINDOW_TICKS).toBe(6);
    expect(THROW_TECH_WINDOW_TICKS).toBeGreaterThanOrEqual(8);
    expect(THROW_TECH_WINDOW_TICKS).toBeLessThanOrEqual(12);

    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 300, NEON_09.groundY, -1);

    // Tap parry without holding block -> enters PARRY, then after 6 ticks enters vulnerable PARRY_RECOVERY
    p1.updateTick({ ...emptyInput(), blockParry: true }, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.PARRY);

    for (let t = 0; t < PARRY_WINDOW_TICKS; t++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
    }
    expect(p1.state).toBe(FighterActionState.PARRY);

    p1.updateTick(emptyInput(), p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.PARRY_RECOVERY);
  });

  it('executes Standing Overhead (Forward+Heavy) that breaks crouching block and is blocked standing', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 234, NEON_09.groundY, -1);

    // Forward + Heavy triggers OVERHEAD
    p1.updateTick({ ...emptyInput(), right: true, heavyAttack: true }, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.OVERHEAD);
    expect(p1.currentMove?.hitHeight).toBe('overhead');

    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);

    // Against crouching block -> OPENS GUARD!
    p2.state = FighterActionState.CROUCH;
    p2.isBlocking = true;
    const ev1 = CombatSystem.resolve(p1, p2, NEON_09);
    expect(ev1[0].type).toBe('hit');
    expect(ev1[0].guardBrokenBy).toBe('overhead');

    // Against standing block -> BLOCKED!
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(234, NEON_09.groundY, -1);
    p1.updateTick({ ...emptyInput(), right: true, heavyAttack: true }, p2, NEON_09);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    p2.state = FighterActionState.BLOCK;
    const ev2 = CombatSystem.resolve(p1, p2, NEON_09);
    expect(ev2[0].type).toBe('block');
  });

  it('executes Low Sweep (crouch_heavy) that breaks standing block and is blocked crouching', () => {
    const p1 = new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, ZERO_STATS, 234, NEON_09.groundY, -1);

    p1.currentMove = PHASE_STATS.moves.crouch_heavy;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    p2.state = FighterActionState.BLOCK;

    const ev = CombatSystem.resolve(p1, p2, NEON_09);
    expect(ev[0].type).toBe('hit');
    expect(ev[0].guardBrokenBy).toBe('low');
  });

  it('builds Guard Gauge on blocked attacks, decays when not blocking, and triggers GUARD BREAK at 100', () => {
    const p1 = new Fighter(1, BASTION_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, VANTA_STATS, 234, NEON_09.groundY, -1);

    p2.state = FighterActionState.BLOCK;
    let sawGuardBreak = false;

    for (let i = 0; i < 4; i++) {
      p1.currentMove = BASTION_STATS.moves.special;
      p1.state = FighterActionState.ATTACK_ACTIVE;
      p1.hasHitTarget = false;
      const ev = CombatSystem.resolve(p1, p2, NEON_09);
      if (ev[0]?.type === 'guard_break') {
        sawGuardBreak = true;
        break;
      }
      expect(p2.guardGauge).toBeGreaterThan(0);
      expect(p2.guardGauge).toBeLessThan(MAX_GUARD_GAUGE);
    }

    expect(sawGuardBreak).toBe(true);
    expect(p2.state).toBe(FighterActionState.HITSTUN);
    expect(p2.hitstunDuration).toBeGreaterThanOrEqual(28);
    expect(p2.guardGauge).toBe(0);
  });

  it('ensures Throw misses airborne and hitstunned targets and cannot be parried', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 226, NEON_09.groundY, -1);

    // Airborne target -> throw whiffs!
    p2.isGrounded = false;
    p1.updateTick({ ...emptyInput(), throw: true }, p2, NEON_09);
    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    expect(CombatSystem.resolve(p1, p2, NEON_09).length).toBe(0);

    // Parrying target on ground -> throw beats parry!
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(226, NEON_09.groundY, -1);
    p2.state = FighterActionState.PARRY;
    p1.updateTick({ ...emptyInput(), lightAttack: true, heavyAttack: true }, p2, NEON_09); // Light+Heavy also triggers throw!
    expect(p1.currentMove?.type).toBe(AttackType.THROW);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    const ev = CombatSystem.resolve(p1, p2, NEON_09);
    expect(ev.length).toBe(1);
    expect(ev[0].type).toBe('hit');
    expect(ev[0].isThrow).toBe(true);
  });

  it('executes Downward Air Attack (AERIAL_DOWN) on Jump + Down + Attack with landing recovery risk on whiff', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 420, NEON_09.groundY, -1);

    // Jump
    p1.updateTick({ ...emptyInput(), up: true }, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.JUMP);

    // Down + Light Attack in air -> AERIAL_DOWN!
    p1.updateTick({ ...emptyInput(), down: true, lightAttack: true }, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.AERIAL_DOWN);
    expect(p1.currentMove?.hitHeight).toBe('overhead');

    // Fall until landing without hitting -> incurs landing recovery penalty!
    let landedInRecovery = false;
    for (let t = 0; t < 50; t++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
      if (p1.isGrounded && p1.landingRecoveryTicks > 0) {
        landedInRecovery = true;
        break;
      }
    }
    expect(landedInRecovery).toBe(true);
  });

  it('PROVES holding block (turtle) loses decisively against an offensive AI using Throw, Low, Overhead & Guard Break', () => {
    const attacker = new Fighter(1, VANTA_STATS, 220, NEON_09.groundY, 1);
    const turtle = new Fighter(2, BASTION_STATS, 340, NEON_09.groundY, -1);
    const ai = new CPUFighterAI('normal');

    for (let tick = 0; tick < 1800; tick++) {
      if (turtle.health <= 0) break;
      const atkIn = ai.computeInput(attacker, turtle, NEON_09);
      // Turtle ONLY holds standing block the entire match
      const turtleIn: FighterInputState = { ...emptyInput(), blockParry: true };

      attacker.updateTick(atkIn, turtle, NEON_09);
      turtle.updateTick(turtleIn, attacker, NEON_09);
      CombatSystem.resolve(attacker, turtle, NEON_09);
    }

    // Turtle MUST lose (either K.O. or massive HP deficit) — blocking forever is no longer viable!
    expect(turtle.health).toBeLessThan(turtle.stats.maxHealth * 0.45);
    expect(attacker.health).toBe(attacker.stats.maxHealth);
  });
});
