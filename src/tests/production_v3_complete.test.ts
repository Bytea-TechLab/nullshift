import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { ROSTER, VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { ARENAS, NEON_09, NULL_SINGULARITY } from '../arenas/neon09';
import { FighterActionState, FighterInputState } from '../combat/Types';
import { AnimationController } from '../animation/AnimationController';
import { CPUFighterAI } from '../ai/CPUFighterAI';
import { BOSS_NULL_OMEGA, buildArcadeLadder, CHARACTER_ENDINGS } from '../modes/ArcadeMode';
import { SaveManager } from '../core/SaveManager';
import { soundSystem } from '../core/SoundSystem';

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

describe('NULL//SHIFT v3.0 — Complete Production, Arcade, Persistence & Stress Suite', () => {
  describe('4-Stage Arcade Ladder, Boss & Character Endings', () => {
    it('builds a valid 4-stage ladder culminating in NULL//OMEGA at NULL SINGULARITY for every fighter', () => {
      for (const char of ROSTER) {
        const ladder = buildArcadeLadder(char);
        expect(ladder.length).toBe(4);
        // Stages 1-3 are the 3 other rivals (no mirror match)
        const stageIds = ladder.slice(0, 3).map((s) => s.opponent.id);
        expect(stageIds).not.toContain(char.id);
        expect(new Set(stageIds).size).toBe(3);

        // Stage 4 is Final Boss NULL//OMEGA in NULL_SINGULARITY
        const bossStage = ladder[3];
        expect(bossStage.isBoss).toBe(true);
        expect(bossStage.opponent.id).toBe(BOSS_NULL_OMEGA.id);
        expect(bossStage.arena.id).toBe(NULL_SINGULARITY.id);
        expect(bossStage.difficulty).toBe('hard');

        // Bespoke character ending exists
        expect(CHARACTER_ENDINGS[char.id]).toBeDefined();
        expect(CHARACTER_ENDINGS[char.id].lines.length).toBeGreaterThanOrEqual(3);
      }
    });
  });

  describe('SaveManager Persistence, Stats & Achievements', () => {
    let sm: SaveManager;

    beforeEach(() => {
      sm = new SaveManager();
      sm.resetAll();
    });

    it('records match telemetry, unlocks achievements, and tracks Arcade clears cleanly', () => {
      const unlocked1 = sm.recordMatchResult({
        won: true,
        damageDealt: 1850,
        maxCombo: 6,
        parries: 5,
        overdrives: 3
      });

      expect(unlocked1).toContain('first_win');
      expect(unlocked1).toContain('combo_s');
      expect(unlocked1).toContain('parry_ace');
      expect(unlocked1).toContain('overdrive_master');

      const unlocked2 = sm.recordArcadeClear('vanta', 7200);
      expect(unlocked2).toContain('arcade_clear');
      expect(sm.getProfile().clearedFighters).toContain('vanta');
      expect(sm.getProfile().stats.bestArcadeScore).toBe(7200);

      // Clear with remaining 3 fighters -> unlocks all_fighters achievement!
      sm.recordArcadeClear('bastion', 6500);
      sm.recordArcadeClear('phase', 7800);
      const unlockedFinal = sm.recordArcadeClear('zero', 8900);
      expect(unlockedFinal).toContain('all_fighters');
      expect(sm.getProfile().stats.bestArcadeScore).toBe(8900);
    });
  });

  describe('Character-Specific Combat Animations & Light-Chain Choreography', () => {
    it('resolves character-specific combat clips for BASTION, PHASE, and ZERO', () => {
      const bastion = new Fighter(1, BASTION_STATS, 200, NEON_09.groundY, 1);
      bastion.state = FighterActionState.ATTACK_ACTIVE;
      bastion.currentMove = BASTION_STATS.moves.heavy;
      expect(AnimationController.selectClipId(bastion)).toBe('heavy_active_bastion');

      bastion.currentMove = BASTION_STATS.moves.special;
      expect(AnimationController.selectClipId(bastion)).toBe('special_active_bastion');

      const phase = new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1);
      phase.state = FighterActionState.ATTACK_ACTIVE;
      phase.currentMove = PHASE_STATS.moves.heavy;
      expect(AnimationController.selectClipId(phase)).toBe('heavy_active_phase');

      const zero = new Fighter(1, ZERO_STATS, 200, NEON_09.groundY, 1);
      zero.state = FighterActionState.ATTACK_ACTIVE;
      zero.currentMove = ZERO_STATS.moves.light;
      expect(AnimationController.selectClipId(zero)).toBe('light_active_zero');

      zero.currentMove = ZERO_STATS.moves.special;
      expect(AnimationController.selectClipId(zero)).toBe('special_active_zero');
    });

    it('chains Light -> Light into light_chain_active follow-up animation', () => {
      const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
      const p2 = new Fighter(2, BASTION_STATS, 232, NEON_09.groundY, -1);

      p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
      while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) {
        p1.updateTick(emptyInput(), p2, NEON_09);
      }
      CombatSystem.resolve(p1, p2, NEON_09);
      expect(p1.hasHitTarget).toBe(true);

      // Press light again -> triggers chain step 1!
      p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
      expect(p1.attackChainStep).toBe(1);
      expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);

      while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) {
        p1.updateTick(emptyInput(), p2, NEON_09);
      }
      expect(AnimationController.selectClipId(p1)).toBe('light_chain_active');
    });
  });

  describe('Arena Musical Themes & Full Matchup Stress Simulation', () => {
    it('supports all 6 musical themes without errors', () => {
      const themes: Array<'menu' | 'orbital' | 'reactor' | 'citadel' | 'singularity' | 'victory'> = [
        'menu',
        'orbital',
        'reactor',
        'citadel',
        'singularity',
        'victory'
      ];
      for (const t of themes) {
        expect(() => soundSystem.setMusicTheme(t)).not.toThrow();
        expect(soundSystem.musicTheme).toBe(t);
      }
    });

    it('stress-tests all 4 fighters vs BOSS_NULL_OMEGA across 400 ticks each with zero NaNs or wall escapes', () => {
      const aiPlayer = new CPUFighterAI('normal');
      const aiBoss = new CPUFighterAI('hard');

      for (let i = 0; i < ROSTER.length; i++) {
        const arena = ARENAS[i % ARENAS.length];
        const f1 = new Fighter(1, ROSTER[i], 220, arena.groundY, 1);
        const boss = new Fighter(2, BOSS_NULL_OMEGA, 500, arena.groundY, -1);

        // Give both fighters starting energy to stress-test consecutive specials & Overdrives
        f1.energy = 100;
        boss.energy = 100;

        for (let t = 0; t < 400; t++) {
          const in1 = aiPlayer.computeInput(f1, boss, arena);
          const in2 = aiBoss.computeInput(boss, f1, arena);
          f1.updateTick(in1, boss, arena);
          boss.updateTick(in2, f1, arena);
          CombatSystem.resolve(f1, boss, arena);

          const skel1 = AnimationController.evaluateSkeleton(f1);
          const skel2 = AnimationController.evaluateSkeleton(boss);

          expect(Number.isNaN(f1.x)).toBe(false);
          expect(Number.isNaN(boss.x)).toBe(false);
          expect(Number.isNaN(skel1.frontHand.x)).toBe(false);
          expect(Number.isNaN(skel2.frontHand.y)).toBe(false);
          expect(f1.x).toBeGreaterThanOrEqual(arena.minX);
          expect(f1.x).toBeLessThanOrEqual(arena.maxX);
          expect(boss.x).toBeGreaterThanOrEqual(arena.minX);
          expect(boss.x).toBeLessThanOrEqual(arena.maxX);
        }
      }
    });
  });
});
