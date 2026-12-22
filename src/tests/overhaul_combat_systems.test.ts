import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { AttackType, FighterActionState, FighterInputState } from '../combat/Types';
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
  burst: false
});

describe('Combat & Visual Overhaul System Verification', () => {
  let p1: Fighter;
  let p2: Fighter;

  beforeEach(() => {
    effectsManager.clear();
    p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    p2 = new Fighter(2, BASTION_STATS, 240, NEON_09.groundY, -1);
  });

  it('correctly scales hitstop between Light, Heavy, and Special attacks', () => {
    // 1. Light Attack Hitstop
    p1.currentMove = p1.stats.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    const lightEvents = CombatSystem.resolve(p1, p2);
    expect(lightEvents.length).toBe(1);
    expect(lightEvents[0].type).toBe('hit');
    expect(lightEvents[0].hitstop).toBe(4);

    // Reset p1 and p2
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(240, NEON_09.groundY, -1);

    // 2. Heavy Attack Hitstop
    p1.currentMove = p1.stats.moves.heavy;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    const heavyEvents = CombatSystem.resolve(p1, p2);
    expect(heavyEvents.length).toBe(1);
    expect(heavyEvents[0].type).toBe('hit');
    expect(heavyEvents[0].hitstop).toBe(10);
    expect(heavyEvents[0].shakeTrauma).toBeGreaterThan(0.5);

    // Reset p1 and p2
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(240, NEON_09.groundY, -1);

    // 3. Special Attack Hitstop
    p1.currentMove = p1.stats.moves.special;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    const specialEvents = CombatSystem.resolve(p1, p2);
    expect(specialEvents.length).toBe(1);
    expect(specialEvents[0].type).toBe('hit');
    expect(specialEvents[0].hitstop).toBe(14);
    expect(specialEvents[0].shakeTrauma).toBeGreaterThan(0.9);
  });

  it('detects simultaneous attack clash and deflects both fighters without damage', () => {
    p1.x = 200;
    p2.x = 235;

    // Both fighters active attacks
    p1.currentMove = p1.stats.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    p1.hasHitTarget = false;

    p2.currentMove = p2.stats.moves.light;
    p2.state = FighterActionState.ATTACK_ACTIVE;
    p2.hasHitTarget = false;

    const initialP1Health = p1.health;
    const initialP2Health = p2.health;

    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    expect(events[0].type).toBe('clash');
    expect(events[0].damage).toBe(0);
    expect(p1.health).toBe(initialP1Health);
    expect(p2.health).toBe(initialP2Health);
    expect(p1.hasHitTarget).toBe(true);
    expect(p2.hasHitTarget).toBe(true);
    // Both should be pushed backward
    expect(p1.vx).toBeLessThan(0);
    expect(p2.vx).toBeGreaterThan(0);
  });

  it('rewards counter-hit with bonus damage and increased hitstop when hitting defender during startup', () => {
    p1.x = 200;
    p2.x = 235;

    // P1 strikes with Light attack
    p1.currentMove = p1.stats.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;

    // P2 is caught during ATTACK_STARTUP
    p2.currentMove = p2.stats.moves.heavy;
    p2.state = FighterActionState.ATTACK_STARTUP;

    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    expect(events[0].isCounterHit).toBe(true);
    // Base light is 55, with 15% counter-hit bonus it should be Math.round(55 * 1.15) = 63
    expect(events[0].damage).toBeGreaterThan(55);
    expect(events[0].hitstop).toBe(7); // 4 + 3 counter bonus
  });

  it('allows hit-cancelling light attack into heavy during early recovery', () => {
    p1.x = 200;
    p2.x = 235;

    const inputAttack = emptyInput();
    inputAttack.lightAttack = true;

    // Start light attack
    p1.updateTick(inputAttack, p2, NEON_09);
    for (let i = 0; i < p1.currentMove!.startupTicks; i++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
    }
    expect(p1.state).toBe(FighterActionState.ATTACK_ACTIVE);

    // Resolve hit
    CombatSystem.resolve(p1, p2);
    expect(p1.hasHitTarget).toBe(true);

    // Advance to recovery
    for (let i = 0; i < p1.currentMove!.activeTicks; i++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
    }
    expect(p1.state).toBe(FighterActionState.ATTACK_RECOVERY);

    // Input heavy attack during early recovery -> cancels into heavy startup!
    const heavyCancelInput = emptyInput();
    heavyCancelInput.heavyAttack = true;
    p1.updateTick(heavyCancelInput, p2, NEON_09);

    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove!.type).toBe(AttackType.HEAVY);
  });

  it('smoothly dampens screen shake trauma without infinite jitter', () => {
    effectsManager.triggerScreenShake(12);
    expect(effectsManager.trauma).toBe(1.0);

    // Update 30 ticks
    for (let i = 0; i < 30; i++) {
      effectsManager.update();
    }
    expect(effectsManager.trauma).toBeLessThan(0.1);
  });

  it('verifies all 4 fighter archetypes have distinctive attributes and weapon data', () => {
    const vanta = new Fighter(1, VANTA_STATS, 200, 290, 1);
    const bastion = new Fighter(1, BASTION_STATS, 200, 290, 1);
    const phase = new Fighter(1, PHASE_STATS, 200, 290, 1);
    const zero = new Fighter(1, ZERO_STATS, 200, 290, 1);

    expect(vanta.stats.silhouetteType).toBe('swordsman');
    expect(bastion.stats.silhouetteType).toBe('heavy');
    expect(phase.stats.silhouetteType).toBe('assassin');
    expect(zero.stats.silhouetteType).toBe('blaster');

    // Bastion is heaviest, Phase is fastest
    expect(bastion.stats.weight).toBeGreaterThan(vanta.stats.weight);
    expect(phase.stats.walkSpeed).toBeGreaterThan(bastion.stats.walkSpeed);
  });
});
