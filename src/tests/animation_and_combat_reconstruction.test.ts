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

describe('NULL//SHIFT - Reconstruction of Animation, Pose & Combat Systems', () => {
  let p1: Fighter;
  let p2: Fighter;

  beforeEach(() => {
    effectsManager.clear();
    p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    p2 = new Fighter(2, BASTION_STATS, 280, NEON_09.groundY, -1);
  });

  // =========================================================================
  // 1. GROUND ANCHORING & BIOMECHANICAL CROUCH (NO SINKING)
  // =========================================================================
  it('garante que agachar mantém os pés ancorados no chão sem afundar a coordenada física', () => {
    const groundY = NEON_09.groundY;
    expect(p1.y).toBe(groundY);

    const crouchInput = emptyInput();
    crouchInput.down = true;

    // Advance 10 ticks while crouching
    for (let i = 0; i < 10; i++) {
      p1.updateTick(crouchInput, p2, NEON_09);
      expect(p1.y).toBe(groundY); // Physical Y never sinks into ground!
      expect(p1.vy).toBe(0);
      expect(p1.isGrounded).toBe(true);
    }

    expect(p1.state).toBe(FighterActionState.CROUCH);
    expect(p1.crouchTransition).toBe(1.0); // Full crouched posture achieved

    // Hurtbox shrinks in height from 64 to 42, anchored at ground
    const hurtbox = p1.getHurtbox();
    expect(hurtbox.height).toBe(42);
    expect(hurtbox.y).toBe(-42); // Reaches from y = -42 to ground y = 0
  });

  it('transição fluida de entrada e saída do agachamento sem teletransporte ou perda de chão', () => {
    const groundY = NEON_09.groundY;
    const crouchInput = emptyInput();
    crouchInput.down = true;

    // Entering crouch
    p1.updateTick(crouchInput, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.CROUCH);
    expect(p1.crouchTransition).toBeGreaterThan(0);

    // Release crouch
    const neutralInput = emptyInput();
    p1.updateTick(neutralInput, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.IDLE);
    expect(p1.y).toBe(groundY);

    // After a few ticks, crouch transition returns to 0
    for (let i = 0; i < 6; i++) {
      p1.updateTick(neutralInput, p2, NEON_09);
      expect(p1.y).toBe(groundY);
    }
    expect(p1.crouchTransition).toBe(0);
    expect(p1.getHurtbox().height).toBe(64);
  });

  // =========================================================================
  // 2. CROUCHING ATTACKS FOR ALL ROSTER CHARACTERS
  // =========================================================================
  it('todos os 4 personagens possuem golpes específicos de agachamento (crouch_light e crouch_heavy)', () => {
    const fighters = [
      new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1),
      new Fighter(1, BASTION_STATS, 200, NEON_09.groundY, 1),
      new Fighter(1, PHASE_STATS, 200, NEON_09.groundY, 1),
      new Fighter(1, ZERO_STATS, 200, NEON_09.groundY, 1)
    ];

    for (const f of fighters) {
      expect(f.stats.moves.crouch_light).toBeDefined();
      expect(f.stats.moves.crouch_heavy).toBeDefined();
      expect(f.stats.moves.crouch_light.type).toBe(AttackType.CROUCH_LIGHT);
      expect(f.stats.moves.crouch_heavy.type).toBe(AttackType.CROUCH_HEAVY);

      // Trigger crouch light
      f.state = FighterActionState.CROUCH;
      const crouchLightInput = emptyInput();
      crouchLightInput.down = true;
      crouchLightInput.lightAttack = true;

      f.updateTick(crouchLightInput, p2, NEON_09);
      expect(f.state).toBe(FighterActionState.ATTACK_STARTUP);
      expect(f.currentMove?.type).toBe(AttackType.CROUCH_LIGHT);
      expect(f.y).toBe(NEON_09.groundY);

      // Trigger crouch heavy
      f.resetRound(200, NEON_09.groundY, 1);
      f.state = FighterActionState.CROUCH;
      const crouchHeavyInput = emptyInput();
      crouchHeavyInput.down = true;
      crouchHeavyInput.heavyAttack = true;

      f.updateTick(crouchHeavyInput, p2, NEON_09);
      expect(f.state).toBe(FighterActionState.ATTACK_STARTUP);
      expect(f.currentMove?.type).toBe(AttackType.CROUCH_HEAVY);
      expect(f.y).toBe(NEON_09.groundY);
    }
  });

  // =========================================================================
  // 3. COMBOS & INPUT BUFFERING
  // =========================================================================
  it('combos conectam fluidamente via input buffering sem necessidade de precisão de 1 frame', () => {
    p1.x = 200;
    p2.x = 230;

    // 1. Inicia golpe leve
    const lightInput = emptyInput();
    lightInput.lightAttack = true;
    p1.updateTick(lightInput, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);

    // Avança até active
    while (p1.state === FighterActionState.ATTACK_STARTUP) {
      p1.updateTick(emptyInput(), p2, NEON_09);
    }
    expect(p1.state).toBe(FighterActionState.ATTACK_ACTIVE);

    // Aplica impacto
    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    expect(p1.hasHitTarget).toBe(true);

    // Bufferiza golpe pesado durante active frames
    const heavyBufferInput = emptyInput();
    heavyBufferInput.heavyAttack = true;
    p1.updateTick(heavyBufferInput, p2, NEON_09);

    // Deve cancelar imediatamente no golpe pesado!
    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove?.type).toBe(AttackType.HEAVY);
    expect(p1.bufferedAttack).toBeNull(); // Buffer consumido com sucesso
  });

  it('permite cadeia completa de combo: Light -> Heavy -> Special', () => {
    p1.x = 200;
    p2.x = 230;
    p1.energy = 50; // Energia para o especial

    // 1. Light Attack
    const lightInput = emptyInput();
    lightInput.lightAttack = true;
    p1.updateTick(lightInput, p2, NEON_09);

    // Avança para active e acerta
    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2);

    // 2. Cancela em Heavy Attack
    const heavyInput = emptyInput();
    heavyInput.heavyAttack = true;
    p1.updateTick(heavyInput, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.HEAVY);

    // Avança Heavy para active e acerta
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2);

    // 3. Cancela em Special Attack
    const specialInput = emptyInput();
    specialInput.special = true;
    p1.updateTick(specialInput, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.SPECIAL);
  });

  // =========================================================================
  // 4. HIT REACTIONS & SYNCHRONIZATION
  // =========================================================================
  it('registra reações de acerto diferenciadas (light, heavy, crouch)', () => {
    p1.x = 200;
    p2.x = 230;

    // 1. Acerto leve em pé
    p1.currentMove = p1.stats.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    p2.state = FighterActionState.IDLE;
    CombatSystem.resolve(p1, p2);
    expect(p2.hitReactionType).toBe('light');
    expect(p2.state).toBe(FighterActionState.HITSTUN);

    // 2. Acerto pesado em pé
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(230, NEON_09.groundY, -1);
    p1.currentMove = p1.stats.moves.heavy;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    CombatSystem.resolve(p1, p2);
    expect(p2.hitReactionType).toBe('heavy');

    // 3. Acerto enquanto agachado
    p1.resetRound(200, NEON_09.groundY, 1);
    p2.resetRound(230, NEON_09.groundY, -1);
    p2.state = FighterActionState.CROUCH;
    p1.currentMove = p1.stats.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    CombatSystem.resolve(p1, p2);
    expect(p2.hitReactionType).toBe('crouch');
  });

  it('defesa agachada bloqueia e mantém postura agachada com dano de chip', () => {
    p1.x = 200;
    p2.x = 230;
    p2.state = FighterActionState.CROUCH;
    p2.isBlocking = true;
    const initialHealth = p2.health;

    p1.currentMove = p1.stats.moves.heavy;
    p1.state = FighterActionState.ATTACK_ACTIVE;

    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    expect(events[0].type).toBe('block');
    expect(p2.health).toBeLessThan(initialHealth);
  });

  // =========================================================================
  // 5. THE 12 MANDATORY VALIDATION SCENARIOS (SECTION 10)
  // =========================================================================
  it('Cenário 1: Personagem parado durante vários segundos mantém posição e solo consistentes', () => {
    for (let tick = 0; tick < 180; tick++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
      expect(p1.y).toBe(NEON_09.groundY);
      expect(p1.isGrounded).toBe(true);
      expect(p1.state).toBe(FighterActionState.IDLE);
    }
  });

  it('Cenário 2: Entrada e saída repetida do agachamento sem afundar ou teletransportar', () => {
    const downInput = emptyInput();
    downInput.down = true;
    const neutral = emptyInput();

    for (let cycle = 0; cycle < 5; cycle++) {
      // Enter crouch
      for (let t = 0; t < 6; t++) {
        p1.updateTick(downInput, p2, NEON_09);
        expect(p1.y).toBe(NEON_09.groundY);
      }
      expect(p1.state).toBe(FighterActionState.CROUCH);

      // Exit crouch
      for (let t = 0; t < 6; t++) {
        p1.updateTick(neutral, p2, NEON_09);
        expect(p1.y).toBe(NEON_09.groundY);
      }
      expect(p1.state).toBe(FighterActionState.IDLE);
    }
  });

  it('Cenário 3: Agachamento seguido de ataque executa golpe agachado sem atravessar solo', () => {
    const crouchInput = emptyInput();
    crouchInput.down = true;
    p1.updateTick(crouchInput, p2, NEON_09);

    const attackInput = emptyInput();
    attackInput.down = true;
    attackInput.lightAttack = true;
    p1.updateTick(attackInput, p2, NEON_09);

    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove?.type).toBe(AttackType.CROUCH_LIGHT);
    expect(p1.y).toBe(NEON_09.groundY);
  });

  it('Cenário 4: Ataque seguido de movimento recupera postura e anda sem travamento', () => {
    const atk = emptyInput();
    atk.lightAttack = true;
    p1.updateTick(atk, p2, NEON_09);

    // Finish entire move
    const totalTicks = p1.currentMove!.startupTicks + p1.currentMove!.activeTicks + p1.currentMove!.recoveryTicks;
    for (let t = 0; t < totalTicks + 2; t++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
    }

    expect(p1.state).toBe(FighterActionState.IDLE);

    // Immediately walk
    const walkRight = emptyInput();
    walkRight.right = true;
    p1.updateTick(walkRight, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.WALK_FORWARD);
    expect(p1.vx).toBeGreaterThan(0);
  });

  it('Cenário 5: Mudança rápida de direção orienta sem distorção', () => {
    p1.x = 200;
    p2.x = 300;
    p1.updateTick(emptyInput(), p2, NEON_09);
    expect(p1.direction).toBe(1);

    // Move p1 past p2
    p1.x = 350;
    p1.updateTick(emptyInput(), p2, NEON_09);
    expect(p1.direction).toBe(-1);
  });

  it('Cenário 6: Saltos e aterrissagens funcionam com gravidade e contato no solo', () => {
    const jumpInput = emptyInput();
    jumpInput.up = true;
    p1.updateTick(jumpInput, p2, NEON_09);

    expect(p1.state).toBe(FighterActionState.JUMP);
    expect(p1.vy).toBeLessThan(0);
    expect(p1.isGrounded).toBe(false);

    // Simulate airborne arc until landing
    for (let t = 0; t < 60; t++) {
      p1.updateTick(emptyInput(), p2, NEON_09);
      if (p1.isGrounded) break;
    }

    expect(p1.isGrounded).toBe(true);
    expect(p1.y).toBe(NEON_09.groundY);
    expect(p1.state).toBe(FighterActionState.IDLE);
  });

  it('Cenário 7: Golpes leves e pesados apresentam antecipação e impacto proporcionais', () => {
    expect(p1.stats.moves.light.startupTicks).toBeLessThan(p1.stats.moves.heavy.startupTicks);
    expect(p1.stats.moves.light.damage).toBeLessThan(p1.stats.moves.heavy.damage);
  });

  it('Cenário 8: Combo completo do início ao fim funciona mecanicamente', () => {
    p1.x = 200;
    p2.x = 230;
    p1.energy = 50;

    // Start light
    const lInput = emptyInput();
    lInput.lightAttack = true;
    p1.updateTick(lInput, p2, NEON_09);
    while (p1.state === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2);

    // Cancel to heavy
    const hInput = emptyInput();
    hInput.heavyAttack = true;
    p1.updateTick(hInput, p2, NEON_09);
    while ((p1.state as FighterActionState) === FighterActionState.ATTACK_STARTUP) p1.updateTick(emptyInput(), p2, NEON_09);
    CombatSystem.resolve(p1, p2);

    // Cancel to special
    const sInput = emptyInput();
    sInput.special = true;
    p1.updateTick(sInput, p2, NEON_09);
    expect(p1.currentMove?.type).toBe(AttackType.SPECIAL);
  });

  it('Cenário 9: Combo interrompido por Burst breakout do defensor', () => {
    // v4.0 balance rule: Burst breakout during HITSTUN costs 65 energy
    p2.energy = 75;
    p2.state = FighterActionState.HITSTUN;

    const burstInput = emptyInput();
    burstInput.burst = true;

    p2.updateTick(burstInput, p1, NEON_09);
    expect(p2.state).toBe(FighterActionState.BURST);
    expect(p2.burstShockwaveActive).toBe(true);
    expect(p2.energy).toBe(10); // 65 energy consumed
  });

  it('Cenário 10: Ataque bloqueado gera recuo, chip damage e mantém integridade da guarda', () => {
    p1.x = 200;
    p2.x = 230;
    p2.state = FighterActionState.BLOCK;
    const initialHealth = p2.health;

    p1.currentMove = p1.stats.moves.heavy;
    p1.state = FighterActionState.ATTACK_ACTIVE;

    CombatSystem.resolve(p1, p2);
    expect(p2.health).toBeLessThan(initialHealth);
    expect(p2.vx).toBeGreaterThan(0); // pushed back
  });

  it('Cenário 11: Dois jogadores atacando simultaneamente geram clash sem dano', () => {
    p1.x = 200;
    p2.x = 235;
    p1.currentMove = p1.stats.moves.light;
    p1.state = FighterActionState.ATTACK_ACTIVE;
    p2.currentMove = p2.stats.moves.light;
    p2.state = FighterActionState.ATTACK_ACTIVE;

    const events = CombatSystem.resolve(p1, p2);
    expect(events.length).toBe(1);
    expect(events[0].type).toBe('clash');
    expect(events[0].damage).toBe(0);
  });

  it('Cenário 12: Combate prolongado mantém física, estados e taxas sem drift ou corrupção', () => {
    for (let roundTick = 0; roundTick < 300; roundTick++) {
      const p1In = emptyInput();
      const p2In = emptyInput();

      if (roundTick % 40 === 0) p1In.lightAttack = true;
      if (roundTick % 70 === 0) p1In.down = true;
      if (roundTick % 90 === 0) p2In.blockParry = true;

      p1.updateTick(p1In, p2, NEON_09);
      p2.updateTick(p2In, p1, NEON_09);
      CombatSystem.resolve(p1, p2);

      // Verify invariant: grounded characters are never below groundY
      if (p1.isGrounded) expect(p1.y).toBe(NEON_09.groundY);
      if (p2.isGrounded) expect(p2.y).toBe(NEON_09.groundY);
      expect(p1.x).toBeGreaterThanOrEqual(NEON_09.minX);
      expect(p1.x).toBeLessThanOrEqual(NEON_09.maxX);
      expect(p2.x).toBeGreaterThanOrEqual(NEON_09.minX);
      expect(p2.x).toBeLessThanOrEqual(NEON_09.maxX);
    }
  });
});
