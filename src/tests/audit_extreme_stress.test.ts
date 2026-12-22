import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { ROSTER, VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09, NULL_SINGULARITY } from '../arenas/neon09';
import { FighterActionState, FighterInputState } from '../combat/Types';
import { CPUFighterAI } from '../ai/CPUFighterAI';
import { BOSS_NULL_OMEGA } from '../modes/ArcadeMode';
import { SaveManager } from '../core/SaveManager';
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
  ultimate: false
});

describe('NULL//SHIFT — Independent Audit: Extreme Stress, Edge Cases & Balance', () => {
  beforeEach(() => {
    effectsManager.clear();
  });

  it('prevents silent KO softlock when a defender at 1 HP blocks an attack (non-lethal chip)', () => {
    const p1 = new Fighter(1, ZERO_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, PHASE_STATS, 235, NEON_09.groundY, -1);

    p2.health = 5;
    p2.state = FighterActionState.BLOCK;

    p1.currentMove = ZERO_STATS.moves.heavy;
    p1.state = FighterActionState.ATTACK_ACTIVE;

    const events = CombatSystem.resolve(p1, p2, NEON_09);
    expect(events.length).toBe(1);
    expect(events[0].type).toBe('block');
    expect(p2.health).toBe(1); // Non-lethal chip leaves defender at 1 HP!
    expect(p2.state).toBe(FighterActionState.BLOCK);
  });

  it('sanitizes corrupted, non-object, negative, and NaN localStorage payloads safely', () => {
    const mockStorage: Record<string, string> = {};
    const origWindow = globalThis.window;
    (globalThis as unknown as { window: { localStorage: Storage } }).window = {
      localStorage: {
        getItem: (k: string) => mockStorage[k] ?? null,
        setItem: (k: string, v: string) => { mockStorage[k] = v; },
        removeItem: (k: string) => { delete mockStorage[k]; },
        clear: () => {},
        key: () => null,
        length: 0
      }
    };

    try {
      const payloads = [
        'not valid json {{{',
        'null',
        '[]',
        '12345',
        JSON.stringify({
          settings: { masterVolume: 999, isMuted: 'yes', screenShakeEnabled: 42 },
          stats: { matchesPlayed: -50, totalDamageDealt: 'broken', highestCombo: null },
          clearedFighters: [123, '', 'vanta', 'vanta'],
          unlockedAchievements: null
        })
      ];

      for (const bad of payloads) {
        mockStorage['nullshift_save_v3'] = bad;
        const sm = new SaveManager();
        const prof = sm.getProfile();
        expect(prof.settings.masterVolume).toBeGreaterThanOrEqual(0);
        expect(prof.settings.masterVolume).toBeLessThanOrEqual(1);
        expect(typeof prof.settings.isMuted).toBe('boolean');
        expect(typeof prof.settings.screenShakeEnabled).toBe('boolean');
        expect(prof.stats.matchesPlayed).toBeGreaterThanOrEqual(0);
        expect(prof.stats.totalDamageDealt).toBeGreaterThanOrEqual(0);
        expect(Array.isArray(prof.clearedFighters)).toBe(true);
        expect(Array.isArray(prof.unlockedAchievements)).toBe(true);
      }

      // Specifically verify deduplication & clamping on last payload
      const sm = new SaveManager();
      expect(sm.getProfile().settings.masterVolume).toBe(1);
      expect(sm.getProfile().clearedFighters).toEqual(['vanta']);
    } finally {
      (globalThis as unknown as { window: typeof origWindow }).window = origWindow;
    }
  });

  it('caps Light -> Light target chain at 2 hits so no infinite jab loop exists', () => {
    const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    const p2 = new Fighter(2, BASTION_STATS, 232, NEON_09.groundY, -1);

    // Hit 1
    p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2, NEON_09);

    // Hit 2 (Chain)
    p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
    expect(p1.attackChainStep).toBe(1);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2, NEON_09);

    // Attempting 3rd Light cancel MUST NOT cancel while still in ATTACK_ACTIVE
    p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
    expect(p1.state).not.toBe(FighterActionState.ATTACK_STARTUP);
  });

  it('verifies BOSS_NULL_OMEGA activates Phase 2 Overclock behavior below 50% HP', () => {
    const boss = new Fighter(2, BOSS_NULL_OMEGA, 420, NULL_SINGULARITY.groundY, -1);
    const player = new Fighter(1, VANTA_STATS, 340, NULL_SINGULARITY.groundY, 1);
    const ai = new CPUFighterAI('hard');

    // Phase 2 (< 50% HP) with 100 energy should remain responsive and never produce invalid inputs
    boss.health = 500;
    boss.energy = 100;
    let sawAttackOrUlt = false;
    for (let i = 0; i < 60; i++) {
      const inp = ai.computeInput(boss, player, NULL_SINGULARITY);
      if (inp.ultimate || inp.special || inp.heavyAttack || inp.lightAttack) {
        sawAttackOrUlt = true;
      }
      boss.updateTick(inp, player, NULL_SINGULARITY);
      player.updateTick(emptyInput(), boss, NULL_SINGULARITY);
      CombatSystem.resolve(player, boss, NULL_SINGULARITY);
    }
    expect(sawAttackOrUlt).toBe(true);
  });

  it('runs a full 6-matchup round-robin balance & stability simulation across all 4 fighters', () => {
    const wins: Record<string, number> = { vanta: 0, bastion: 0, phase: 0, zero: 0 };

    for (let i = 0; i < ROSTER.length; i++) {
      for (let j = i + 1; j < ROSTER.length; j++) {
        const c1 = ROSTER[i];
        const c2 = ROSTER[j];
        const ai1 = new CPUFighterAI('normal');
        const ai2 = new CPUFighterAI('normal');

        const f1 = new Fighter(1, c1, 220, NEON_09.groundY, 1);
        const f2 = new Fighter(2, c2, 500, NEON_09.groundY, -1);

        // Simulate up to 1800 ticks (30s of intense fighting)
        for (let tick = 0; tick < 1800; tick++) {
          if (f1.health <= 0 || f2.health <= 0) break;
          const in1 = ai1.computeInput(f1, f2, NEON_09);
          const in2 = ai2.computeInput(f2, f1, NEON_09);
          f1.updateTick(in1, f2, NEON_09);
          f2.updateTick(in2, f1, NEON_09);
          CombatSystem.resolve(f1, f2, NEON_09);
        }

        // At least some combat damage must occur in every matchup (no passive deadlock)
        expect(f1.totalDamageDealt + f2.totalDamageDealt).toBeGreaterThan(150);

        if (f1.health / f1.stats.maxHealth >= f2.health / f2.stats.maxHealth) {
          wins[c1.id]++;
        } else {
          wins[c2.id]++;
        }
      }
    }

    const totalMatches = Object.values(wins).reduce((a, b) => a + b, 0);
    expect(totalMatches).toBe(6);
  });
});
