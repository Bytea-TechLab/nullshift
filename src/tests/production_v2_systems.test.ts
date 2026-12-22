import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { ROSTER, VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { ARENAS, NEON_09, AETHER_CORE, VOID_CITADEL, NULL_SINGULARITY } from '../arenas/neon09';
import { AttackType, FighterActionState, FighterInputState } from '../combat/Types';
import { CPUFighterAI } from '../ai/CPUFighterAI';
import { effectsManager } from '../rendering/EffectsManager';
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

describe('NULL//SHIFT v2.0 Production Systems', () => {
  beforeEach(() => {
    effectsManager.clear();
  });

  describe('Ultimate (Overdrive) System', () => {
    it('defines a unique 100-energy ultimate move for all 4 fighters', () => {
      const ultIds = new Set<string>();
      for (const char of ROSTER) {
        expect(char.moves.ultimate).toBeDefined();
        expect(char.moves.ultimate.type).toBe(AttackType.ULTIMATE);
        expect(char.moves.ultimate.energyCost).toBe(100);
        expect(char.moves.ultimate.isUltimate).toBe(true);
        expect(char.moves.ultimate.damage).toBeGreaterThanOrEqual(300);
        ultIds.add(char.moves.ultimate.id);
      }
      expect(ultIds.size).toBe(4);
    });

    it('blocks ultimate activation below 100 energy and activates at 100 energy with callback', () => {
      const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
      const p2 = new Fighter(2, BASTION_STATS, 260, NEON_09.groundY, -1);
      const cb = vi.fn();
      p1.onUltimateActivated = cb;

      const ultInput = { ...emptyInput(), ultimate: true };

      p1.energy = 80;
      p1.updateTick(ultInput, p2, NEON_09);
      expect(p1.state).not.toBe(FighterActionState.ATTACK_STARTUP);
      expect(cb).not.toHaveBeenCalled();

      p1.energy = 100;
      p1.updateTick(ultInput, p2, NEON_09);
      expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
      expect(p1.currentMove?.type).toBe(AttackType.ULTIMATE);
      expect(p1.energy).toBe(0);
      expect(p1.ultimatesUsed).toBe(1);
      expect(cb).toHaveBeenCalledTimes(1);
    });

    it('teleports PHASE behind opponent when PHASE ultimate activates', () => {
      const p1 = new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1);
      const p2 = new Fighter(2, BASTION_STATS, 400, NEON_09.groundY, -1);
      p1.energy = 100;

      p1.updateTick({ ...emptyInput(), ultimate: true }, p2, NEON_09);
      const startup = p1.currentMove!.startupTicks;
      for (let i = 0; i < startup; i++) {
        p1.updateTick(emptyInput(), p2, NEON_09);
      }

      expect(p1.state).toBe(FighterActionState.ATTACK_ACTIVE);
      expect(Math.abs(p1.x - p2.x)).toBeLessThan(60);
    });
  });

  describe('Character Passives & Unique Mechanics', () => {
    it('BASTION Super-Armor absorbs 1 hit during Heavy attack without entering hitstun', () => {
      const bastion = new Fighter(1, BASTION_STATS, 200, NEON_09.groundY, 1);
      const vanta = new Fighter(2, VANTA_STATS, 235, NEON_09.groundY, -1);

      bastion.startAttack(BASTION_STATS.moves.heavy);
      expect(bastion.superArmorAvailable).toBe(true);

      vanta.currentMove = VANTA_STATS.moves.light;
      vanta.state = FighterActionState.ATTACK_ACTIVE;

      const hpBefore = bastion.health;
      const events = CombatSystem.resolve(vanta, bastion);
      expect(events.length).toBe(1);
      expect(events[0].type).toBe('armor');
      expect(bastion.state).toBe(FighterActionState.ATTACK_STARTUP); // did NOT flinch!
      expect(bastion.superArmorAvailable).toBe(false); // armor consumed
      expect(bastion.health).toBeLessThan(hpBefore);
      expect(hpBefore - bastion.health).toBeLessThan(VANTA_STATS.moves.light.damage);
    });

    it('PHASE can execute a mid-air dimensional double-jump and resets on landing', () => {
      const phase = new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1);
      const dummy = new Fighter(2, BASTION_STATS, 400, NEON_09.groundY, -1);
      phase.resetRound(200, NEON_09.groundY, 1);
      expect(phase.airJumpsRemaining).toBe(1);

      // Jump 1
      phase.updateTick({ ...emptyInput(), up: true }, dummy, NEON_09);
      expect(phase.state).toBe(FighterActionState.JUMP);
      // Release up
      phase.updateTick(emptyInput(), dummy, NEON_09);
      // Press up again in mid-air -> double jump!
      phase.vy = 2.0; // falling slightly
      phase.updateTick({ ...emptyInput(), up: true }, dummy, NEON_09);
      expect(phase.airJumpsRemaining).toBe(0);
      expect(phase.vy).toBeLessThan(-5);
    });

    it('ZERO deals higher chip damage on blocked hits compared to other fighters', () => {
      const zero = new Fighter(1, ZERO_STATS, 200, NEON_09.groundY, 1);
      const vanta = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
      const def1 = new Fighter(2, BASTION_STATS, 235, NEON_09.groundY, -1);
      const def2 = new Fighter(2, BASTION_STATS, 235, NEON_09.groundY, -1);

      def1.state = FighterActionState.BLOCK;
      def2.state = FighterActionState.BLOCK;

      zero.currentMove = { ...VANTA_STATS.moves.heavy }; // same base damage (130)
      zero.state = FighterActionState.ATTACK_ACTIVE;

      vanta.currentMove = { ...VANTA_STATS.moves.heavy };
      vanta.state = FighterActionState.ATTACK_ACTIVE;

      const evZero = CombatSystem.resolve(zero, def1);
      const evVanta = CombatSystem.resolve(vanta, def2);

      expect(evZero[0].type).toBe('block');
      expect(evVanta[0].type).toBe('block');
      expect(evZero[0].damage).toBeGreaterThan(evVanta[0].damage);
    });

    it('allows launcher jump-cancel on CROUCH_HEAVY hit for aerial chase combos', () => {
      const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
      const p2 = new Fighter(2, BASTION_STATS, 235, NEON_09.groundY, -1);

      p1.startAttack(VANTA_STATS.moves.crouch_heavy);
      for (let i = 0; i < VANTA_STATS.moves.crouch_heavy.startupTicks; i++) {
        p1.updateTick(emptyInput(), p2, NEON_09);
      }
      expect(p1.state).toBe(FighterActionState.ATTACK_ACTIVE);

      CombatSystem.resolve(p1, p2);
      expect(p1.hasHitTarget).toBe(true);

      // Press UP to jump-cancel launcher!
      p1.updateTick({ ...emptyInput(), up: true }, p2, NEON_09);
      expect(p1.state).toBe(FighterActionState.JUMP);
      expect(p1.isGrounded).toBe(false);
    });
  });

  describe('Combo Style Rank & Dynamic Frame Stun', () => {
    it('tracks combo variety and escalates style ranks across multi-hit sequences', () => {
      const p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
      const p2 = new Fighter(2, BASTION_STATS, 230, NEON_09.groundY, -1);

      // Hit 1: Light
      p1.currentMove = VANTA_STATS.moves.light;
      p1.state = FighterActionState.ATTACK_ACTIVE;
      p1.hasHitTarget = false;
      CombatSystem.resolve(p1, p2);
      expect(p2.hitstunDuration).toBe(VANTA_STATS.moves.light.hitstunTicks);

      // Hit 2: Heavy
      p1.currentMove = VANTA_STATS.moves.heavy;
      p1.state = FighterActionState.ATTACK_ACTIVE;
      p1.hasHitTarget = false;
      p2.state = FighterActionState.HITSTUN;
      CombatSystem.resolve(p1, p2);

      // Hit 3: Special
      p1.currentMove = VANTA_STATS.moves.special;
      p1.state = FighterActionState.ATTACK_ACTIVE;
      p1.hasHitTarget = false;
      p2.state = FighterActionState.HITSTUN;
      CombatSystem.resolve(p1, p2);

      expect(p2.comboHitsReceived).toBe(3);
      expect(p2.comboUniqueMoves.size).toBe(3);
      expect(p2.comboRank).not.toBe('');
      expect(p1.maxComboDealt).toBe(3);
      expect(p1.totalDamageDealt).toBeGreaterThan(200);
    });
  });

  describe('Tactical AI Combatant & Long-Run Match Stability', () => {
    it('runs a 600-tick AI vs AI battle across all 4 arenas without NaNs or out-of-bounds', () => {
      expect(ARENAS.length).toBe(4);
      expect(ARENAS.map((a) => a.id)).toEqual([NEON_09.id, AETHER_CORE.id, VOID_CITADEL.id, NULL_SINGULARITY.id]);

      const ai1 = new CPUFighterAI('hard');
      const ai2 = new CPUFighterAI('normal');

      for (const arena of ARENAS) {
        const f1 = new Fighter(1, VANTA_STATS, 220, arena.groundY, 1);
        const f2 = new Fighter(2, ZERO_STATS, 500, arena.groundY, -1);

        for (let tick = 0; tick < 600; tick++) {
          const in1 = ai1.computeInput(f1, f2, arena);
          const in2 = ai2.computeInput(f2, f1, arena);
          f1.updateTick(in1, f2, arena);
          f2.updateTick(in2, f1, arena);
          CombatSystem.resolve(f1, f2);

          expect(Number.isNaN(f1.x)).toBe(false);
          expect(Number.isNaN(f1.y)).toBe(false);
          expect(Number.isNaN(f2.x)).toBe(false);
          expect(Number.isNaN(f2.y)).toBe(false);
          expect(f1.x).toBeGreaterThanOrEqual(arena.minX);
          expect(f1.x).toBeLessThanOrEqual(arena.maxX);
          expect(f2.x).toBeGreaterThanOrEqual(arena.minX);
          expect(f2.x).toBeLessThanOrEqual(arena.maxX);
        }
      }
    });
  });

  describe('Adaptive Audio & Super-Flash VFX', () => {
    it('supports all new v2 SFX and adaptive music intensity levels cleanly', () => {
      expect(() => soundSystem.setMusicIntensity(0)).not.toThrow();
      expect(() => soundSystem.setMusicIntensity(1)).not.toThrow();
      expect(() => soundSystem.setMusicIntensity(2)).not.toThrow();
      expect(() => soundSystem.playSfx('super_flash')).not.toThrow();
      expect(() => soundSystem.playSfx('armor_absorb')).not.toThrow();
      expect(() => soundSystem.playSfx('combo_rank_up')).not.toThrow();
    });

    it('manages super-flash freeze and floor pulse decay cleanly', () => {
      effectsManager.triggerSuperFlash('VANTA', 'CORTE SINGULARIDADE', '#00e5ff', 300, 260, 10);
      expect(effectsManager.superFlashTicks).toBe(10);
      expect(effectsManager.floorPulseAlpha).toBeGreaterThan(0);

      for (let i = 0; i < 12; i++) {
        effectsManager.update();
      }
      expect(effectsManager.superFlashTicks).toBe(0);
    });
  });
});
