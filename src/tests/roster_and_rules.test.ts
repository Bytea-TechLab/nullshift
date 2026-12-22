import { describe, it, expect } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { ROSTER, VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { AttackType, FighterActionState, FighterInputState } from '../combat/Types';
import { HitboxSystem } from '../combat/HitboxSystem';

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

describe('Roster Integrity & Combat Rules', () => {
  it('contains all 4 fighters with valid stats, moves and types', () => {
    expect(ROSTER.length).toBe(4);
    for (const char of ROSTER) {
      expect(char.name).toBeDefined();
      expect(char.maxHealth).toBeGreaterThanOrEqual(900);
      expect(char.walkSpeed).toBeGreaterThan(2);
      expect(char.moves.light).toBeDefined();
      expect(char.moves.heavy).toBeDefined();
      expect(char.moves.aerial).toBeDefined();
      expect(char.moves.special).toBeDefined();

      // Check move structure
      expect(char.moves.light.type).toBe(AttackType.LIGHT);
      expect(char.moves.heavy.type).toBe(AttackType.HEAVY);
      expect(char.moves.aerial.type).toBe(AttackType.AERIAL);
      expect(char.moves.special.type).toBe(AttackType.SPECIAL);
      expect(char.moves.special.energyCost).toBeGreaterThan(0);
    }
  });

  it('correctly handles chip damage and blockstun when blocking attacks', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 230, NEON_09.groundY, -1);

    // P2 holds block
    p2.state = FighterActionState.BLOCK;
    const initialHealth = p2.health;

    // P1 heavy attack
    p1.currentMove = p1.stats.moves.heavy;
    p1.state = FighterActionState.ATTACK_ACTIVE;

    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    expect(events[0].type).toBe('block');
    // Chip damage is ~15% of heavy (130 * 0.15 = 20)
    expect(events[0].damage).toBeLessThan(40);
    expect(p2.health).toBe(initialHealth - events[0].damage);
    expect(p2.state).toBe(FighterActionState.BLOCK);
  });

  it('correctly auto-orients facing direction based on opponent position', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 300, NEON_09.groundY, -1);

    p1.updateTick(emptyInput(), p2, NEON_09);
    expect(p1.direction).toBe(1);

    // Swap positions
    p1.x = 400;
    p1.updateTick(emptyInput(), p2, NEON_09);
    expect(p1.direction).toBe(-1);
  });

  it('tests geometric HitboxSystem facing flip logic', () => {
    const box = { x: 20, y: -40, width: 30, height: 20 };
    const rightWorld = HitboxSystem.toWorldBox(box, 100, 200, 1);
    expect(rightWorld.left).toBe(120);
    expect(rightWorld.right).toBe(150);

    const leftWorld = HitboxSystem.toWorldBox(box, 100, 200, -1);
    expect(leftWorld.right).toBe(80);
    expect(leftWorld.left).toBe(50);
  });

  it('tests special attack energy requirement: cannot activate without enough energy', () => {
    const p1 = new Fighter(1, ZERO_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, PHASE_STATS, 350, NEON_09.groundY, -1);

    p1.energy = 10; // Zero's special requires 40
    const spInput = emptyInput();
    spInput.special = true;

    p1.updateTick(spInput, p2, NEON_09);
    // Should NOT enter attack startup because energy < cost
    expect(p1.state).not.toBe(FighterActionState.ATTACK_STARTUP);

    // Now give enough energy
    p1.energy = 50;
    p1.updateTick(spInput, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.energy).toBe(10); // 50 - 40 = 10
  });

  it('resets fighter round state cleanly', () => {
    const p1 = new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1);
    p1.applyDamage(500);
    p1.gainEnergy(80);
    p1.comboHitsReceived = 5;

    p1.resetRound(220, NEON_09.groundY, 1);
    expect(p1.health).toBe(PHASE_STATS.maxHealth);
    expect(p1.comboHitsReceived).toBe(0);
    expect(p1.state).toBe(FighterActionState.IDLE);
    expect(p1.x).toBe(220);
  });
});
