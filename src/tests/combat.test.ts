import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { VANTA_STATS, BASTION_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { FighterActionState, FighterInputState } from '../combat/Types';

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

describe('Combat System & Fighter Mechanics', () => {
  let p1: Fighter;
  let p2: Fighter;

  beforeEach(() => {
    p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    p2 = new Fighter(2, BASTION_STATS, 250, NEON_09.groundY, -1);
  });

  it('initializes fighters with correct stats and facing directions', () => {
    expect(p1.health).toBe(1000);
    expect(p2.health).toBe(1200);
    expect(p1.direction).toBe(1);
    expect(p2.direction).toBe(-1);
    expect(p1.state).toBe(FighterActionState.IDLE);
  });

  it('updates movement and clamps within arena bounds', () => {
    const inputWalkLeft = emptyInput();
    inputWalkLeft.left = true;

    // Move p1 left towards edge
    p1.x = 60;
    for (let i = 0; i < 30; i++) {
      p1.updateTick(inputWalkLeft, p2, NEON_09);
    }
    expect(p1.x).toBeGreaterThanOrEqual(NEON_09.minX);
  });

  it('correctly executes light attack startup, active and recovery states', () => {
    const inputAttack = emptyInput();
    inputAttack.lightAttack = true;

    // Trigger attack
    p1.updateTick(inputAttack, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove).not.toBeNull();

    // Progress through startup ticks
    const startup = p1.currentMove!.startupTicks;
    const neutralInput = emptyInput();
    for (let i = 0; i < startup; i++) {
      p1.updateTick(neutralInput, p2, NEON_09);
    }
    expect(p1.state).toBe(FighterActionState.ATTACK_ACTIVE);
    expect(p1.getActiveWorldHitbox()).not.toBeNull();
  });

  it('detects hit and applies damage once per attack instance', () => {
    // Put fighters close
    p1.x = 200;
    p2.x = 230;

    const inputAttack = emptyInput();
    inputAttack.lightAttack = true;
    p1.updateTick(inputAttack, p2, NEON_09);

    const neutralInput = emptyInput();
    for (let i = 0; i < p1.currentMove!.startupTicks; i++) {
      p1.updateTick(neutralInput, p2, NEON_09);
    }

    const initialHealth = p2.health;
    const events = CombatSystem.resolve(p1, p2);

    expect(events.length).toBe(1);
    expect(events[0].type).toBe('hit');
    expect(p2.health).toBeLessThan(initialHealth);
    expect(p1.hasHitTarget).toBe(true);

    // Resolving again in the same active window should NOT deal duplicate damage
    const secondEvents = CombatSystem.resolve(p1, p2);
    expect(secondEvents.length).toBe(0);
  });

  it('handles parry deflect: 0 damage, stun attacker, energy reward', () => {
    p1.x = 200;
    p2.x = 230;

    // P1 attacks
    const inputAttack = emptyInput();
    inputAttack.heavyAttack = true;
    p1.updateTick(inputAttack, p2, NEON_09);

    // Fast-forward P1 to active
    for (let i = 0; i < p1.currentMove!.startupTicks; i++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
    }

    // P2 parries
    p2.transitionTo(FighterActionState.PARRY);

    const initialP2Health = p2.health;
    const initialP2Energy = p2.energy;

    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    expect(events[0].type).toBe('parry');
    expect(p2.health).toBe(initialP2Health); // 0 damage
    expect(p2.energy).toBeGreaterThan(initialP2Energy);
    expect(p1.state).toBe(FighterActionState.HITSTUN); // Attacker stunned
  });

  it('applies combo damage scaling on repeated hits', () => {
    p1.x = 200;
    p2.x = 230;

    // Simulate P2 already in a 4-hit combo
    p2.comboHitsReceived = 4;
    const initialHealth = p2.health;

    const inputAttack = emptyInput();
    inputAttack.heavyAttack = true;
    p1.updateTick(inputAttack, p2, NEON_09);
    for (let i = 0; i < p1.currentMove!.startupTicks; i++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
    }

    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    // Heavy attack nominal damage is 130; scaled with 4 hits should be strictly lower
    expect(events[0].damage).toBeLessThan(130);
    expect(p2.health).toBe(initialHealth - events[0].damage);
  });

  it('supports burst breakout when energy is available', () => {
    // v4.0 balance rule: Burst breakout during HITSTUN costs 65 energy (high-stakes escape)
    p1.energy = 65;
    p1.state = FighterActionState.HITSTUN;

    const burstInput = emptyInput();
    burstInput.burst = true;

    p1.updateTick(burstInput, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.BURST);
    expect(p1.energy).toBe(0);
    expect(p1.burstShockwaveActive).toBe(true);
  });
});
