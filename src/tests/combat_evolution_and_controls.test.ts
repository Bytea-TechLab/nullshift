import { describe, it, expect, beforeEach } from 'vitest';
import { Fighter } from '../combat/Fighter';
import { CombatSystem } from '../combat/CombatSystem';
import { ROSTER, VANTA_STATS, BASTION_STATS, PHASE_STATS, ZERO_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { AttackType, FighterActionState, FighterInputState } from '../combat/Types';
import { AnimationController } from '../animation/AnimationController';
import { formatKeyCode, KeyboardControlsOverlay } from '../ui/KeyboardControlsOverlay';
import { inputManager } from '../input/InputManager';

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

describe('NULL//SHIFT — Combat Evolution & PC Control Visibility', () => {
  let p1: Fighter;
  let p2: Fighter;

  beforeEach(() => {
    p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    p2 = new Fighter(2, BASTION_STATS, 232, NEON_09.groundY, -1);
  });

  it('defines distinct AERIAL and AERIAL_HEAVY finisher moves for all 4 fighters', () => {
    for (const char of ROSTER) {
      expect(char.moves.aerial).toBeDefined();
      expect(char.moves.aerial_heavy).toBeDefined();
      expect(char.moves.aerial.type).toBe(AttackType.AERIAL);
      expect(char.moves.aerial_heavy.type).toBe(AttackType.AERIAL_HEAVY);
      expect(char.moves.aerial_heavy.damage).toBeGreaterThan(char.moves.aerial.damage);
      expect(char.moves.aerial.canCancelInto).toContain(AttackType.AERIAL_HEAVY);
    }
  });

  it('executes Light -> Light -> Heavy chain route cleanly', () => {
    // 1. Light
    p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2, NEON_09);
    expect(p2.comboHitsReceived).toBe(1);

    // 2. Light Chain
    p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
    expect(p1.attackChainStep).toBe(1);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2, NEON_09);
    expect(p2.comboHitsReceived).toBe(2);

    // 3. Cancel into Heavy
    p1.updateTick({ ...emptyInput(), heavyAttack: true }, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.HEAVY);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2, NEON_09);
    expect(p2.comboHitsReceived).toBe(3);
  });

  it('executes Light -> Launcher (Down+Heavy) -> Jump Cancel -> Air Light -> Air Heavy Finisher', () => {
    // 1. Light
    p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2, NEON_09);

    // 2. Cancel Light into Crouch Heavy (Launcher) with Down + Heavy
    p1.updateTick({ ...emptyInput(), down: true, heavyAttack: true }, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.CROUCH_HEAVY);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2, NEON_09);
    expect(p1.hasHitTarget).toBe(true);

    // 3. Jump-cancel launcher into aerial chase
    p1.updateTick({ ...emptyInput(), up: true }, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.JUMP);
    expect(p1.isGrounded).toBe(false);

    // 4. Air Light -> connects -> cancels into Air Heavy Finisher!
    p1.updateTick({ ...emptyInput(), lightAttack: true }, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.AERIAL);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    // Align opponent in air right in front of p1 to verify clean Air Light -> Air Heavy cancel
    p2.x = p1.x + 26;
    p2.y = p1.y;
    p2.state = FighterActionState.HITSTUN;
    CombatSystem.resolve(p1, p2, NEON_09);
    expect(p1.hasHitTarget).toBe(true);

    // 5. Cancel Air Light into Air Heavy Finisher
    p1.updateTick({ ...emptyInput(), heavyAttack: true }, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.AERIAL_HEAVY);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    expect(AnimationController.selectClipId(p1)).toBe('aerial_heavy_active');

    p2.x = p1.x + 26;
    p2.y = p1.y;
    p2.state = FighterActionState.HITSTUN;
    const ev = CombatSystem.resolve(p1, p2, NEON_09);
    expect(ev.length).toBe(1);
    expect(ev[0].hitstop).toBe(11);
    expect(p2.state).toBe(FighterActionState.KNOCKDOWN); // Air Heavy Finisher forces hard knockdown!
  });

  it('allows PHASE to Dodge-Cancel Heavy on hit for dimensional pressure', () => {
    const phase = new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1);
    const dummy = new Fighter(2, ZERO_STATS, 232, NEON_09.groundY, -1);

    phase.startAttack(PHASE_STATS.moves.heavy);
    while (phase.state === FighterActionState.ATTACK_STARTUP) phase.updateTick(emptyInput(), dummy, NEON_09);
    CombatSystem.resolve(phase, dummy, NEON_09);
    expect(phase.hasHitTarget).toBe(true);

    phase.updateTick({ ...emptyInput(), dodge: true, right: true }, dummy, NEON_09);
    expect(phase.state).toBe(FighterActionState.DODGE);
  });

  it('applies repetition scaling & hitstun decay when spamming the same move, and records interrupted combo summary', () => {
    p1.currentMove = VANTA_STATS.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    p1.hasHitTarget = false;
    const ev1 = CombatSystem.resolve(p1, p2, NEON_09);
    const stun1 = p2.hitstunDuration;

    // Repeat exact same move
    p1.currentMove = VANTA_STATS.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    p1.hasHitTarget = false;
    p2.state = FighterActionState.HITSTUN;
    const ev2 = CombatSystem.resolve(p1, p2, NEON_09);
    const stun2 = p2.hitstunDuration;

    expect(ev2[0].damage).toBeLessThan(ev1[0].damage);
    expect(stun2).toBeLessThan(stun1);
    expect(p2.comboMoveHistory.length).toBe(2);

    // Burst interrupts the combo -> records interrupted combo summary!
    p2.energy = 60;
    p2.triggerBurst();
    expect(p2.lastComboSummary).not.toBeNull();
    expect(p2.lastComboSummary?.interrupted).toBe(true);
    expect(p2.lastComboSummary?.hits).toBe(2);
  });

  it('formats real InputManager keybindings accurately and toggles KeyboardControlsOverlay visibility state', () => {
    expect(formatKeyCode(inputManager.p1Bindings.left[0])).toBe('A');
    expect(formatKeyCode(inputManager.p1Bindings.right[0])).toBe('D');
    expect(formatKeyCode(inputManager.p1Bindings.up[0])).toBe('W');
    expect(formatKeyCode(inputManager.p1Bindings.down[0])).toBe('S');
    expect(formatKeyCode(inputManager.p1Bindings.lightAttack[0])).toBe('F');
    expect(formatKeyCode(inputManager.p1Bindings.heavyAttack[0])).toBe('G');
    expect(formatKeyCode(inputManager.p1Bindings.special[0])).toBe('R');
    expect(formatKeyCode(inputManager.p1Bindings.blockParry[0])).toBe('T');
    expect(formatKeyCode(inputManager.p1Bindings.dodge[0])).toBe('ESP');
    expect(formatKeyCode(inputManager.p1Bindings.burst[0])).toBe('E');
    expect(formatKeyCode(inputManager.p1Bindings.ultimate[0])).toBe('Q');

    const overlay = new KeyboardControlsOverlay();
    overlay.setVisible(true);
    expect(overlay.isVisible).toBe(true);
    expect(overlay.isMinimized).toBe(false);
    overlay.toggleMinimized();
    expect(overlay.isMinimized).toBe(true);
    overlay.toggleMinimized();
    expect(overlay.isMinimized).toBe(false);
    overlay.destroy();
  });
});
