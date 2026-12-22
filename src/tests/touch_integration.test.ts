import { describe, it, expect, beforeEach } from 'vitest';
import { inputManager } from '../input/InputManager';
import { Fighter } from '../combat/Fighter';
import { VANTA_STATS, BASTION_STATS } from '../characters/roster';
import { NEON_09 } from '../arenas/neon09';
import { AttackType, FighterActionState } from '../combat/Types';
import { MatchScene, MatchFlowState } from '../scenes/MatchScene';
import { TouchOverlay } from '../ui/TouchOverlay';
import { getVirtualCanvasCoords } from '../core/Coords';

describe('Touchscreen Controls Integration & Gameplay Flow', () => {
  let p1: Fighter;
  let p2: Fighter;

  beforeEach(() => {
    inputManager.clearInputs();
    p1 = new Fighter(1, VANTA_STATS, 200, NEON_09.groundY, 1);
    p2 = new Fighter(2, BASTION_STATS, 400, NEON_09.groundY, -1);
  });

  it('direcional touch produz movimento real no lutador (frente, trás, pulo e agachar)', () => {
    const startX = p1.x;

    // 1. Andar para a direita (frente)
    inputManager.setTouchAction(1, 'right', true);
    let inputState = inputManager.getPlayerInput(1);
    expect(inputState.right).toBe(true);
    p1.updateTick(inputState, p2, NEON_09);

    expect(p1.vx).toBeGreaterThan(0);
    expect(p1.x).toBeGreaterThan(startX);
    expect(p1.state).toBe(FighterActionState.WALK_FORWARD);

    // Solta direita e pressiona esquerda (trás)
    inputManager.setTouchAction(1, 'right', false);
    inputManager.setTouchAction(1, 'left', true);
    inputState = inputManager.getPlayerInput(1);
    p1.updateTick(inputState, p2, NEON_09);

    expect(p1.vx).toBeLessThan(0);
    expect(p1.state).toBe(FighterActionState.WALK_BACKWARD);

    // Solta esquerda e pressiona agachar
    inputManager.setTouchAction(1, 'left', false);
    inputManager.setTouchAction(1, 'down', true);
    inputState = inputManager.getPlayerInput(1);
    p1.updateTick(inputState, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.CROUCH);

    // Solta agachar e pressiona pulo
    inputManager.setTouchAction(1, 'down', false);
    inputManager.setTouchAction(1, 'up', true);
    inputState = inputManager.getPlayerInput(1);
    p1.updateTick(inputState, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.JUMP);
    expect(p1.vy).toBeLessThan(0);
  });

  it('manter botão de ataque touch aciona o golpe correto e gera hitbox ativa', () => {
    // Simula toque no botão LEVE
    inputManager.setTouchAction(1, 'lightAttack', true);
    const input = inputManager.getPlayerInput(1);

    expect(input.lightAttack).toBe(true);

    p1.updateTick(input, p2, NEON_09);

    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove).not.toBeNull();
    expect(p1.currentMove!.type).toBe(AttackType.LIGHT);

    // Avança ticks de antecipação (startup)
    for (let i = 0; i < p1.currentMove!.startupTicks; i++) {
      p1.updateTick(inputManager.getPlayerInput(1), p2, NEON_09);
    }

    expect(p1.state).toBe(FighterActionState.ATTACK_ACTIVE);
    expect(p1.getActiveWorldHitbox()).not.toBeNull();
  });

  it('ataque pesado touch e habilidade especial consomem comando e iniciam golpes respectivos', () => {
    // Ataque pesado
    inputManager.setTouchAction(1, 'heavyAttack', true);
    let input = inputManager.getPlayerInput(1);
    p1.updateTick(input, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove!.type).toBe(AttackType.HEAVY);

    // Reseta estado para testar especial
    p1.resetRound(200, NEON_09.groundY, 1);
    p1.energy = 50; // Energia necessária para golpe especial
    inputManager.clearInputs();

    inputManager.setTouchAction(1, 'special', true);
    input = inputManager.getPlayerInput(1);
    p1.updateTick(input, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove!.type).toBe(AttackType.SPECIAL);
  });

  it('soltar o botão de defesa encerra o comando contínuo sem deixar guarda presa', () => {
    // Pressiona e segura PARRY/DEF
    inputManager.setTouchAction(1, 'blockParry', true);
    p1.updateTick(inputManager.getPlayerInput(1), p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.PARRY);

    // Segura por mais de 8 ticks para entrar em BLOQUEIO contínuo
    for (let i = 0; i < 10; i++) {
      p1.updateTick(inputManager.getPlayerInput(1), p2, NEON_09);
    }
    expect(p1.state).toBe(FighterActionState.BLOCK);

    // Solta o botão de defesa
    inputManager.setTouchAction(1, 'blockParry', false);
    const releasedInput = inputManager.getPlayerInput(1);
    expect(releasedInput.blockParry).toBe(false);

    p1.updateTick(releasedInput, p2, NEON_09);

    // O lutador deve retornar imediatamente para IDLE
    expect(p1.state).toBe(FighterActionState.IDLE);
  });

  it('dois ponteiros simultâneos (multi-touch) controlam movimento e ataque sem cancelamento mútuo', () => {
    // Dedo 1 no D-Pad (mover para frente)
    inputManager.setTouchAction(1, 'right', true);

    // Dedo 2 no botão de ataque pesado
    inputManager.setTouchAction(1, 'heavyAttack', true);

    const dualInput = inputManager.getPlayerInput(1);
    expect(dualInput.right).toBe(true);
    expect(dualInput.heavyAttack).toBe(true);

    // Executa golpe com ambos ativos (Prompt 1: Frente + Pesado executa golpe OVERHEAD de quebra de guarda agachada)
    p1.updateTick(dualInput, p2, NEON_09);
    expect(p1.state).toBe(FighterActionState.ATTACK_STARTUP);
    expect(p1.currentMove!.type).toBe(AttackType.OVERHEAD);

    // Dedo 2 é solto, mas dedo 1 continua no D-Pad
    inputManager.setTouchAction(1, 'heavyAttack', false);
    const postReleaseInput = inputManager.getPlayerInput(1);

    expect(postReleaseInput.heavyAttack).toBe(false);
    expect(postReleaseInput.right).toBe(true); // D-Pad continua ativo e não foi cancelado
  });

  it('dois dedos em botões de ação simultâneos mantêm ambos os comandos ativos', () => {
    inputManager.setTouchAction(1, 'lightAttack', true);
    inputManager.setTouchAction(1, 'heavyAttack', true);

    const input = inputManager.getPlayerInput(1);
    expect(input.lightAttack).toBe(true);
    expect(input.heavyAttack).toBe(true);

    // Solta apenas o ataque leve
    inputManager.setTouchAction(1, 'lightAttack', false);
    const updated = inputManager.getPlayerInput(1);
    expect(updated.lightAttack).toBe(false);
    expect(updated.heavyAttack).toBe(true);
  });

  it('pointercancel e perda de foco limpam todos os comandos touch sem deixar comandos fantasmas ou buffers presos', () => {
    inputManager.setTouchAction(1, 'left', true);
    inputManager.setTouchAction(1, 'blockParry', true);
    inputManager.setTouchAction(1, 'special', true);

    expect(inputManager.getPlayerInput(1).left).toBe(true);
    expect(inputManager.getPlayerInput(1).blockParry).toBe(true);
    expect(inputManager.getPlayerInput(1).special).toBe(true);

    // Dispara cancelamento / blur
    inputManager.clearInputs();

    const clearedInput = inputManager.getPlayerInput(1);
    expect(clearedInput.left).toBe(false);
    expect(clearedInput.right).toBe(false);
    expect(clearedInput.up).toBe(false);
    expect(clearedInput.down).toBe(false);
    expect(clearedInput.lightAttack).toBe(false);
    expect(clearedInput.heavyAttack).toBe(false);
    expect(clearedInput.blockParry).toBe(false);
    expect(clearedInput.special).toBe(false);
    expect(clearedInput.dodge).toBe(false);
    expect(clearedInput.burst).toBe(false);
  });

  it('pausar, retomar e reiniciar posições não quebram os controles de toque e acionam onClear', () => {
    let clearCallbackTriggered = false;
    inputManager.onClear = () => {
      clearCallbackTriggered = true;
    };

    const mockCanvas = {
      width: 480,
      height: 270,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 480, height: 270 }),
      getContext: () => ({
        imageSmoothingEnabled: false,
        save: () => {},
        restore: () => {},
        translate: () => {},
        scale: () => {},
        fillRect: () => {},
        strokeRect: () => {},
        fillText: () => {},
        beginPath: () => {},
        arc: () => {},
        fill: () => {},
        stroke: () => {},
        createRadialGradient: () => ({ addColorStop: () => {} })
      }),
      addEventListener: () => {},
      removeEventListener: () => {}
    } as unknown as HTMLCanvasElement;

    const match = new MatchScene(mockCanvas, VANTA_STATS, BASTION_STATS, false, () => {});

    // Pausa a partida
    match.pauseMatch();
    expect(match.flowState).toBe(MatchFlowState.PAUSED);
    expect(clearCallbackTriggered).toBe(true);

    // Retoma a partida
    clearCallbackTriggered = false;
    match.resumeMatch();
    expect(match.flowState).toBe(MatchFlowState.FIGHTING);
    expect(clearCallbackTriggered).toBe(true);

    // Aplica entrada de toque após retomar
    inputManager.setTouchAction(1, 'lightAttack', true);
    match.updateTick();

    expect(match.p1.state).toBe(FighterActionState.ATTACK_STARTUP);

    // Reinicia posições
    clearCallbackTriggered = false;
    match.resetPositions();
    expect(clearCallbackTriggered).toBe(true);
    expect(match.p1.x).toBe(240);
    expect(match.p2.x).toBe(480);
    expect(match.p1.state).toBe(FighterActionState.IDLE);
  });

  it('getVirtualCanvasCoords mapeia coordenadas de toque perfeitamente para resolução nativa 480x270', () => {
    const mockCanvas = {
      getBoundingClientRect: () => ({
        left: 50,
        top: 25,
        width: 960, // tela com o dobro do tamanho nativo
        height: 540
      })
    } as unknown as HTMLCanvasElement;

    // Toque no canto superior esquerdo do canvas
    const pTopLeft = getVirtualCanvasCoords(mockCanvas, 50, 25);
    expect(pTopLeft.x).toBeCloseTo(0);
    expect(pTopLeft.y).toBeCloseTo(0);

    // Toque no centro da tela
    const pCenter = getVirtualCanvasCoords(mockCanvas, 50 + 480, 25 + 270);
    expect(pCenter.x).toBeCloseTo(240);
    expect(pCenter.y).toBeCloseTo(135);

    // Toque no canto inferior direito
    const pBottomRight = getVirtualCanvasCoords(mockCanvas, 50 + 960, 25 + 540);
    expect(pBottomRight.x).toBeCloseTo(480);
    expect(pBottomRight.y).toBeCloseTo(270);
  });

  it('TouchOverlay instancia, monta e limpa entradas sem exceções de ambiente', () => {
    // Cria DOM mock básico
    const listeners: Record<string, ((e: any) => void)[]> = {};
    const createdElements: any[] = [];

    const fakeElement = (id = '') => {
      const el: any = {
        id,
        style: {},
        textContent: '',
        appendChild: (child: any) => {
          el.children.push(child);
          return child;
        },
        children: [],
        addEventListener: (event: string, handler: (e: any) => void) => {
          if (!listeners[event]) listeners[event] = [];
          listeners[event].push(handler);
        },
        removeEventListener: () => {},
        setPointerCapture: () => {},
        releasePointerCapture: () => {},
        getBoundingClientRect: () => ({ left: 10, top: 10, width: 140, height: 140 })
      };
      createdElements.push(el);
      return el;
    };

    (globalThis as any).document = {
      createElement: () => fakeElement(),
      getElementById: () => fakeElement('game-container'),
      body: fakeElement('body')
    };
    (globalThis as any).window = {
      addEventListener: (event: string, handler: (e: any) => void) => {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(handler);
      },
      removeEventListener: () => {}
    };

    const overlay = new TouchOverlay();
    expect(overlay).toBeDefined();

    overlay.setVisible(true);
    expect(overlay.isVisible).toBe(true);

    overlay.resetAllInputs();
    expect(inputManager.getPlayerInput(1).right).toBe(false);
  });
});
