import { inputManager } from '../input/InputManager';
import { FighterInputState } from '../combat/Types';

export class TouchOverlay {
  private container: HTMLDivElement | null = null;
  public isVisible: boolean = false;
  public onPauseClicked?: () => void;

  private dpadActivePointerId: number | null = null;
  private dpadButtons: Record<string, HTMLDivElement> = {};
  private actionButtons: HTMLDivElement[] = [];
  private actionButtonResets: (() => void)[] = [];
  private clearDPadFn?: () => void;

  constructor() {
    this.createDom();
    this.detectTouchDevice();
  }

  private detectTouchDevice(): void {
    if (typeof window !== 'undefined') {
      const hasTouch = 'ontouchstart' in window || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
      if (hasTouch) {
        this.setVisible(true);
      }
    }
  }

  public setVisible(visible: boolean): void {
    this.isVisible = visible;
    if (this.container) {
      this.container.style.display = visible ? 'block' : 'none';
      if (!visible) {
        this.resetAllInputs();
      }
    }
  }

  public resetAllInputs(): void {
    if (this.clearDPadFn) {
      this.clearDPadFn();
    } else {
      this.dpadActivePointerId = null;
      inputManager.setTouchAction(1, 'left', false);
      inputManager.setTouchAction(1, 'right', false);
      inputManager.setTouchAction(1, 'up', false);
      inputManager.setTouchAction(1, 'down', false);
    }

    for (const reset of this.actionButtonResets) {
      reset();
    }

    for (const btn of Object.values(this.dpadButtons)) {
      btn.style.opacity = '1.0';
      btn.style.transform = 'none';
    }

    for (const btn of this.actionButtons) {
      btn.style.opacity = '1.0';
      btn.style.transform = 'none';
    }

    inputManager.clearTouchInputs();
  }

  private createDom(): void {
    if (typeof document === 'undefined') return;

    this.container = document.createElement('div');
    this.container.id = 'touch-overlay';
    this.container.style.position = 'absolute';
    this.container.style.top = '0';
    this.container.style.left = '0';
    this.container.style.width = '100%';
    this.container.style.height = '100%';
    this.container.style.pointerEvents = 'none';
    this.container.style.userSelect = 'none';
    this.container.style.webkitUserSelect = 'none';
    this.container.style.display = 'none';
    this.container.style.zIndex = '50';

    // Top Pause button
    const pauseBtn = this.createPauseButton();
    this.container.appendChild(pauseBtn);

    // Left D-Pad container
    const dpad = this.createDPad();
    this.container.appendChild(dpad);

    // Right Action Buttons container
    const actions = this.createActionPanel();
    this.container.appendChild(actions);

    // Attach to game-container if available, else body
    const gameContainer = document.getElementById('game-container') || document.body;
    gameContainer.appendChild(this.container);

    // Handle global cancel / blur / responsive mobile scaling
    window.addEventListener('pointercancel', () => this.resetAllInputs());
    window.addEventListener('blur', () => this.resetAllInputs());
    const applyResponsiveScale = () => {
      const vw = window.innerWidth;
      const scale = vw < 430 ? 0.74 : (vw < 560 ? 0.85 : 1.0);
      dpad.style.transformOrigin = 'bottom left';
      dpad.style.transform = `scale(${scale})`;
      actions.style.transformOrigin = 'bottom right';
      actions.style.transform = `scale(${scale})`;
    };
    window.addEventListener('resize', applyResponsiveScale);
    applyResponsiveScale();
  }

  private createPauseButton(): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.textContent = 'PAUSA';
    btn.style.cssText = `
      position: absolute;
      top: max(10px, env(safe-area-inset-top, 10px));
      left: 50%;
      transform: translateX(-50%);
      width: 72px;
      height: 30px;
      background: rgba(10, 16, 26, 0.88);
      color: #00e5ff;
      border: 1.5px solid #00e5ff;
      border-radius: 4px;
      font-family: monospace;
      font-weight: bold;
      font-size: 11px;
      pointer-events: auto;
      touch-action: none;
      user-select: none;
      cursor: pointer;
    `;

    const handlePress = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.onPauseClicked) this.onPauseClicked();
    };

    btn.addEventListener('pointerdown', handlePress);
    return btn;
  }

  private createDPad(): HTMLDivElement {
    const dpad = document.createElement('div');
    dpad.id = 'touch-dpad';
    dpad.style.cssText = `
      position: absolute;
      bottom: max(18px, env(safe-area-inset-bottom, 18px));
      left: max(18px, env(safe-area-inset-left, 18px));
      width: 140px;
      height: 140px;
      pointer-events: auto;
      touch-action: none;
      user-select: none;
      background: rgba(10, 16, 26, 0.4);
      border-radius: 50%;
      border: 1px dashed rgba(0, 229, 255, 0.2);
    `;

    // Directional visual indicators
    const upBtn = this.createDpadVisual('▲', 'top: 4px; left: 45px; width: 50px; height: 40px;');
    const downBtn = this.createDpadVisual('▼', 'bottom: 4px; left: 45px; width: 50px; height: 40px;');
    const leftBtn = this.createDpadVisual('◀', 'top: 45px; left: 4px; width: 40px; height: 50px;');
    const rightBtn = this.createDpadVisual('▶', 'top: 45px; right: 4px; width: 40px; height: 50px;');

    this.dpadButtons = { up: upBtn, down: downBtn, left: leftBtn, right: rightBtn };

    dpad.appendChild(upBtn);
    dpad.appendChild(downBtn);
    dpad.appendChild(leftBtn);
    dpad.appendChild(rightBtn);

    // Multi-touch virtual stick vector tracker
    const updateDirections = (clientX: number, clientY: number) => {
      const rect = dpad.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const deadzone = 12;

      const isLeft = dx < -deadzone;
      const isRight = dx > deadzone;
      const isUp = dy < -deadzone;
      const isDown = dy > deadzone;

      inputManager.setTouchAction(1, 'left', isLeft);
      inputManager.setTouchAction(1, 'right', isRight);
      inputManager.setTouchAction(1, 'up', isUp);
      inputManager.setTouchAction(1, 'down', isDown);

      upBtn.style.opacity = isUp ? '0.5' : '1.0';
      downBtn.style.opacity = isDown ? '0.5' : '1.0';
      leftBtn.style.opacity = isLeft ? '0.5' : '1.0';
      rightBtn.style.opacity = isRight ? '0.5' : '1.0';
    };

    const clearDPad = () => {
      if (this.dpadActivePointerId !== null) {
        try {
          dpad.releasePointerCapture(this.dpadActivePointerId);
        } catch {}
      }
      this.dpadActivePointerId = null;
      inputManager.setTouchAction(1, 'left', false);
      inputManager.setTouchAction(1, 'right', false);
      inputManager.setTouchAction(1, 'up', false);
      inputManager.setTouchAction(1, 'down', false);

      upBtn.style.opacity = '1.0';
      downBtn.style.opacity = '1.0';
      leftBtn.style.opacity = '1.0';
      rightBtn.style.opacity = '1.0';
    };
    this.clearDPadFn = clearDPad;

    dpad.addEventListener('pointerdown', (e: PointerEvent) => {
      if (this.dpadActivePointerId !== null) return;
      e.preventDefault();
      this.dpadActivePointerId = e.pointerId;
      try {
        dpad.setPointerCapture(e.pointerId);
      } catch {}
      updateDirections(e.clientX, e.clientY);
    });

    dpad.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.dpadActivePointerId === e.pointerId) {
        e.preventDefault();
        updateDirections(e.clientX, e.clientY);
      }
    });

    const handlePointerEnd = (e: PointerEvent) => {
      if (this.dpadActivePointerId === e.pointerId) {
        e.preventDefault();
        clearDPad();
      }
    };

    dpad.addEventListener('pointerup', handlePointerEnd);
    dpad.addEventListener('pointercancel', handlePointerEnd);

    return dpad;
  }

  private createDpadVisual(text: string, style: string): HTMLDivElement {
    const div = document.createElement('div');
    div.textContent = text;
    div.style.cssText = `
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(18, 28, 44, 0.75);
      color: #00e5ff;
      border: 1px solid #1f3a5f;
      border-radius: 6px;
      font-size: 14px;
      font-weight: bold;
      pointer-events: none;
      touch-action: none;
      user-select: none;
      ${style}
    `;
    return div;
  }

  private createActionPanel(): HTMLDivElement {
    const panel = document.createElement('div');
    panel.id = 'touch-actions';
    panel.style.cssText = `
      position: absolute;
      bottom: max(16px, env(safe-area-inset-bottom, 16px));
      right: max(16px, env(safe-area-inset-right, 16px));
      width: 190px;
      height: 150px;
      pointer-events: none;
      touch-action: none;
      user-select: none;
    `;

    // 1. Light Attack (LEVE)
    panel.appendChild(
      this.createActionButton('LEVE', 'bottom: 8px; right: 90px; width: 50px; height: 50px; background: rgba(0, 229, 255, 0.25); border-color: #00e5ff;', 'lightAttack')
    );

    // 2. Heavy Attack (PESADO)
    panel.appendChild(
      this.createActionButton('PESADO', 'bottom: 66px; right: 90px; width: 50px; height: 50px; background: rgba(255, 0, 85, 0.25); border-color: #ff0055;', 'heavyAttack')
    );

    // 3. Parry / Block (PARRY)
    panel.appendChild(
      this.createActionButton('PARRY', 'bottom: 8px; right: 26px; width: 50px; height: 50px; background: rgba(0, 255, 136, 0.25); border-color: #00ff88;', 'blockParry')
    );

    // 4. Special Attack (ESP.)
    panel.appendChild(
      this.createActionButton('ESP.', 'bottom: 66px; right: 26px; width: 50px; height: 50px; background: rgba(255, 170, 0, 0.25); border-color: #ffaa00;', 'special')
    );

    // 5. Dodge (ESQ.)
    panel.appendChild(
      this.createActionButton('ESQ.', 'bottom: 122px; right: 26px; width: 50px; height: 30px; font-size: 9px; background: rgba(0, 150, 255, 0.25); border-color: #0096ff;', 'dodge')
    );

    // 6. Burst (RUPTURA)
    panel.appendChild(
      this.createActionButton('RUPTURA', 'bottom: 122px; right: 86px; width: 75px; height: 30px; font-size: 9px; background: rgba(255, 255, 0, 0.25); border-color: #ffff00; color: #ffff00;', 'burst')
    );

    // 7. Ultimate / Overdrive (ULT)
    panel.appendChild(
      this.createActionButton('ULT', 'bottom: 66px; right: 148px; width: 42px; height: 50px; font-size: 10px; background: rgba(195, 0, 255, 0.3); border-color: #c300ff; color: #ffddff;', 'ultimate')
    );

    // 8. Throw / Tech (AGAR.)
    panel.appendChild(
      this.createActionButton('AGAR.', 'bottom: 8px; right: 148px; width: 42px; height: 50px; font-size: 8.5px; background: rgba(255, 68, 255, 0.25); border-color: #ff44ff; color: #ffccff;', 'throw')
    );

    return panel;
  }

  private createActionButton(
    text: string,
    style: string,
    action: keyof FighterInputState
  ): HTMLDivElement {
    const div = document.createElement('div');
    div.textContent = text;
    div.style.cssText = `
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      border: 1.5px solid #2b4366;
      border-radius: 8px;
      font-family: monospace;
      font-size: 10px;
      font-weight: bold;
      pointer-events: auto;
      touch-action: none;
      user-select: none;
      cursor: pointer;
      ${style}
    `;

    this.actionButtons.push(div);

    let activePointerId: number | null = null;

    const reset = () => {
      if (activePointerId !== null) {
        try {
          div.releasePointerCapture(activePointerId);
        } catch {}
      }
      activePointerId = null;
      div.style.opacity = '1.0';
      div.style.transform = 'none';
      inputManager.setTouchAction(1, action, false);
    };

    this.actionButtonResets.push(reset);

    const handlePress = (e: PointerEvent) => {
      if (activePointerId !== null) return;
      e.preventDefault();
      activePointerId = e.pointerId;
      try {
        div.setPointerCapture(e.pointerId);
      } catch {}
      div.style.opacity = '0.5';
      div.style.transform = 'scale(0.92)';
      inputManager.setTouchAction(1, action, true);
    };

    const handleRelease = (e: PointerEvent) => {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        e.preventDefault();
        try {
          div.releasePointerCapture(e.pointerId);
        } catch {}
        activePointerId = null;
        div.style.opacity = '1.0';
        div.style.transform = 'none';
        inputManager.setTouchAction(1, action, false);
      }
    };

    div.addEventListener('pointerdown', handlePress);
    div.addEventListener('pointerup', handleRelease);
    div.addEventListener('pointercancel', handleRelease);

    return div;
  }
}
