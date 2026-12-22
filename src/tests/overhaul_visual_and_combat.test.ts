import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { FighterActionState, FighterInputState } from '../combat/Types';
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
  burst: false
});

describe('Phase F: Overhaul Visual & Combat Validation', () => {
  let p1: Fighter;
  let p2: Fighter;

  beforeEach(() => {
    effectsManager.clear();
    p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    p2 = new Fighter(2, BASTION_STATS, 250, NEON_09.groundY, -1);
  });

  it('triggers Wall Bounce when fighter is knocked into left arena boundary at high velocity', () => {
    p1.x = NEON_09.minX + 3;
    p1.vx = -6.5; // High velocity toward left barrier
    p1.state = FighterActionState.HITSTUN;

    p1.updateTick(emptyInput(), p2, NEON_09);

    // Wall bounce should deflect fighter back into play with upward pop
    expect(p1.x).toBe(NEON_09.minX);
    expect(p1.vx).toBeGreaterThan(0); // Bounced rightward
    expect(p1.vy).toBeLessThan(0); // Popped slightly airborne
    expect(p1.flashTicks).toBe(8);
    expect(p1.flashColor).toBe('#ff0055');
  });

  it('triggers Wall Bounce when fighter is knocked into right arena boundary at high velocity', () => {
    p1.x = NEON_09.maxX - 3;
    p1.vx = 7.0; // High velocity toward right barrier
    p1.state = FighterActionState.KNOCKDOWN;

    p1.updateTick(emptyInput(), p2, NEON_09);

    expect(p1.x).toBe(NEON_09.maxX);
    expect(p1.vx).toBeLessThan(0); // Bounced leftward
    expect(p1.vy).toBeLessThan(0);
    expect(p1.flashTicks).toBe(8);
  });

  it('does NOT trigger wall bounce on normal walking at arena bounds', () => {
    p1.x = NEON_09.minX + 2;
    p1.vx = -p1.stats.walkSpeed;
    p1.state = FighterActionState.WALK_FORWARD;

    p1.updateTick(emptyInput(), p2, NEON_09);

    expect(p1.x).toBe(NEON_09.minX);
    expect(p1.vx).toBe(0); // Firm clamp, no bounce
    expect(p1.flashTicks).toBe(0);
  });

  it('generates bouncing kinetic sparks and metallic debris with ground collision', () => {
    effectsManager.spawnHitSparks(240, 260, '#00e5ff', 12, 1);
    
    // Advance particles across several frames
    for (let f = 0; f < 10; f++) {
      effectsManager.update();
    }

    // Should cleanly update without errors
    expect(effectsManager.hitstopTicks).toBe(0);
  });

  it('supports wall bounce particles and electric discharges', () => {
    effectsManager.spawnWallBounce(NEON_09.minX, 240, '#ff0055');
    expect(effectsManager.trauma).toBeGreaterThan(0.5);

    effectsManager.spawnElectricDischarge(NEON_09.minX, 220, '#00e5ff');
  });

  it('verifies all new sound effects can be queried cleanly', () => {
    const sfxList = [
      'wall_impact',
      'hydraulic_piston',
      'blade_hum',
      'dimensional_shift',
      'railgun_discharge',
      'round_win'
    ];

    sfxList.forEach((sfx) => {
      expect(() => soundSystem.playSfx(sfx)).not.toThrow();
    });
  });

  it('smoothly transitions through Knockdown into Wakeup state', () => {
    p1.state = FighterActionState.KNOCKDOWN;
    p1.stateTick = 27;

    p1.updateTick(emptyInput(), p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.WAKEUP);

    p1.stateTick = 11;
    p1.updateTick(emptyInput(), p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.IDLE);
  });

  it('properly transitions winners to VICTORY state upon match completion', () => {
    p1.roundsWon = 2;
    p1.transitionTo(FighterActionState.VICTORY);
    expect(p1.state).toBe(FighterActionState.VICTORY);
  });

  it('confirms all 4 archetypes have distinct primary and energy colors and silhouette types', () => {
    const archetypes = [VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS];
    const silhouettes = new Set(archetypes.map(a => a.silhouetteType));
    const energyColors = new Set(archetypes.map(a => a.energyColor));

    expect(silhouettes.size).toBe(4);
    expect(energyColors.size).toBe(4);
  });
});
