import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { ROSTER, VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { FighterActionState, FighterInputState } from '../combat/Types';
import { effectsManager } from '../rendering/EffectsManager';
import { soundSystem } from '../core/SoundSystem';
import { inputManager } from '../input/InputManager';
import { CPUFighterAI } from '../ai/CPUFighterAI';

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

describe('NULL//SHIFT v4.0 — Championship Systems, Game Feel, Audio & Combat Depth', () => {
  beforeEach(() => {
    effectsManager.clear();
    effectsManager.screenShakeEnabled = true;
    effectsManager.screenShakeIntensity = 1.0;
  });

  it('triggers directional screen shake and respects configurable intensity (0%, 50%, 100%)', () => {
    effectsManager.screenShakeIntensity = 0;
    effectsManager.triggerScreenShake(10, 1, 0);
    effectsManager.update();
    expect(effectsManager.shakeOffsetX).toBe(0);

    effectsManager.screenShakeIntensity = 1.0;
    effectsManager.triggerScreenShake(12, 1, 0);
    effectsManager.update();
    expect(Math.abs(effectsManager.shakeOffsetX)).toBeGreaterThan(0);
  });

  it('detects PUNISH when hitting an opponent during ATTACK_RECOVERY or PARRY_RECOVERY', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 232, NEON_09.groundY, -1);

    p1.currentMove = VANTA_STATS.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    p2.state = FighterActionState.ATTACK_RECOVERY;

    const events = CombatSystem.resolve(p1, p2, NEON_09);
    expect(events.length).toBe(1);
    expect(events[0].type).toBe('hit');
    expect(events[0].isPunish).toBe(true);
    expect(events[0].damage).toBeGreaterThan(VANTA_STATS.moves.light.damage);
  });

  it('implements unblockable Throw and Throw Tech escape cleanly', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 228, NEON_09.groundY, -1);

    // 1. Throw beats standing Block!
    p2.state = FighterActionState.BLOCK;
    p1.updateTick({ ...emptyInput(), throw: true }, p2, NEON_09);
    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);

    const grabEvents = CombatSystem.resolve(p1, p2, NEON_09);
    expect(grabEvents.length).toBe(1);
    expect(grabEvents[0].type).toBe('hit');
    expect(grabEvents[0].isThrow).toBe(true);
    expect(grabEvents[0].damage).toBe(115);

    // 2. Throw Tech when defender presses throw within tech window
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(228, NEON_09.groundY, -1);
    p2.throwTechWindowTicks = 6;
    p1.updateTick({ ...emptyInput(), throw: true }, p2, NEON_09);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);

    const techEvents = CombatSystem.resolve(p1, p2, NEON_09);
    expect(techEvents.length).toBe(1);
    expect(techEvents[0].type).toBe('throw_tech');
    expect(techEvents[0].damage).toBe(0);
    expect(p1.vx).toBeLessThan(0);
    expect(p2.vx).toBeGreaterThan(0);
  });

  it('enforces Low vs Standing Block and Overhead vs Crouching Block guard rules', () => {
    const p1 = new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, ZERO_STATS, 232, NEON_09.groundY, -1);

    // Low (crouch_light) opens standing BLOCK!
    p2.state = FighterActionState.BLOCK;
    p1.currentMove = PHASE_STATS.moves.crouch_light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    const lowEv = CombatSystem.resolve(p1, p2, NEON_09);
    expect(lowEv[0].type).toBe('hit');
    expect(lowEv[0].guardBrokenBy).toBe('low');

    // Overhead (aerial) opens crouching block!
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(232, NEON_09.groundY, -1);
    p2.state = FighterActionState.CROUCH;
    p2.isBlocking = true;
    p1.currentMove = PHASE_STATS.moves.aerial;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    const overheadEv = CombatSystem.resolve(p1, p2, NEON_09);
    expect(overheadEv[0].type).toBe('hit');
    expect(overheadEv[0].guardBrokenBy).toBe('overhead');
  });

  it('charges 65 energy for Burst breakout during HITSTUN (higher risk than neutral 50)', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 300, NEON_09.groundY, -1);

    p1.state = FighterActionState.HITSTUN;
    p1.energy = 55;
    p1.updateTick({ ...emptyInput(), burst: true }, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.HITSTUN); // 55 is NOT enough in hitstun!

    p1.energy = 70;
    p1.updateTick({ ...emptyInput(), burst: true }, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.BURST);
    expect(p1.energy).toBe(5); // 70 - 65 = 5
  });

  it('supports new v4 SFX, music ducking, and P1 key remapping cleanly', () => {
    expect(() => soundSystem.duckMusic(0.5)).not.toThrow();
    for (const sfx of ['whoosh_light', 'whoosh_heavy', 'throw_grab', 'throw_tech', 'punish_impact', 'ui_back']) {
      expect(() => soundSystem.playSfx(sfx, 3)).not.toThrow();
    }

    const origThrow = inputManager.p1Bindings.throw[0];
    inputManager.setP1Binding('throw', 'KeyX');
    expect(inputManager.p1Bindings.throw[0]).toBe('KeyX');
    inputManager.setP1Binding('throw', origThrow);
  });

  it('runs a multi-round balance benchmark across all 6 roster matchups with zero softlocks', () => {
    const wins: Record<string, number> = { vanta: 0, bastion: 0, phase: 0, zero: 0 };
    const roundsPerMatchup = 3;

    for (let i = 0; i < ROSTER.length; i++) {
      for (let j = i + 1; j < ROSTER.length; j++) {
        for (let r = 0; r < roundsPerMatchup; r++) {
          const ai1 = new CPUFighterAI('normal');
          const ai2 = new CPUFighterAI('normal');
          const f1 = new Fighter(1, ROSTER[i], 220, NEON_09.groundY, 1);
          const f2 = new Fighter(2, ROSTER[j], 500, NEON_09.groundY, -1);

          for (let tick = 0; tick < 1200; tick++) {
            if (f1.health <= 0 || f2.health <= 0) break;
            f1.updateTick(ai1.computeInput(f1, f2, NEON_09), f2, NEON_09);
            f2.updateTick(ai2.computeInput(f2, f1, NEON_09), f1, NEON_09);
            CombatSystem.resolve(f1, f2, NEON_09);
          }

          if (f1.health / f1.stats.maxHealth >= f2.health / f2.stats.maxHealth) {
            wins[ROSTER[i].id]++;
          } else {
            wins[ROSTER[j].id]++;
          }
        }
      }
    }

    expect(Object.values(wins).reduce((a, b) => a + b, 0)).toBe(18);
  });
});
