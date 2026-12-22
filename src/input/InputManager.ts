import { FighterInputState } from '../combat/Types';

export interface KeyBindingMap {
  left: string[];
  right: string[];
  up: string[];
  down: string[];
  lightAttack: string[];
  heavyAttack: string[];
  blockParry: string[];
  special: string[];
  dodge: string[];
  burst: string[];
  ultimate: string[];
  throw: string[];
}

export class InputManager {
  private activeKeys: Set<string> = new Set();
  public onClear?: () => void;

  public p1Bindings: KeyBindingMap = {
    left: ['KeyA'],
    right: ['KeyD'],
    up: ['KeyW'],
    down: ['KeyS'],
    lightAttack: ['KeyF'],
    heavyAttack: ['KeyG'],
    blockParry: ['KeyT'],
    special: ['KeyR'],
    dodge: ['Space'],
    burst: ['KeyE'],
    ultimate: ['KeyQ'],
    throw: ['KeyV']
  };

  public p2Bindings: KeyBindingMap = {
    left: ['ArrowLeft'],
    right: ['ArrowRight'],
    up: ['ArrowUp'],
    down: ['ArrowDown'],
    lightAttack: ['KeyJ', 'Numpad1'],
    heavyAttack: ['KeyK', 'Numpad2'],
    blockParry: ['KeyL', 'Numpad4'],
    special: ['KeyU', 'Numpad5'],
    dodge: ['KeyO', 'Numpad0'],
    burst: ['KeyI', 'Numpad3'],
    ultimate: ['KeyY', 'Numpad6'],
    throw: ['KeyB', 'Numpad7']
  };

  // Virtual inputs injected by touch or UI
  public touchP1: Partial<FighterInputState> = {};
  public touchP2: Partial<FighterInputState> = {};

  // Input buffer queues for smooth combat execution
  private p1Buffer: Partial<FighterInputState> = {};
  private p2Buffer: Partial<FighterInputState> = {};
  private p1BufferTicks: Record<string, number> = {};
  private p2BufferTicks: Record<string, number> = {};
  private readonly BUFFER_WINDOW = 8; // ticks

  constructor() {
    this.setupListeners();
  }

  private setupListeners(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      // Prevent browser scrolling with arrow keys / space during gameplay
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      this.activeKeys.add(e.code);
      this.bufferKey(1, e.code);
      this.bufferKey(2, e.code);
    });

    window.addEventListener('keyup', (e: KeyboardEvent) => {
      this.activeKeys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.clearInputs();
    });

    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });
  }

  public clearInputs(): void {
    this.activeKeys.clear();
    this.p1Buffer = {};
    this.p2Buffer = {};
    this.p1BufferTicks = {};
    this.p2BufferTicks = {};
    this.clearTouchInputs();
    if (this.onClear) {
      this.onClear();
    }
  }

  public clearTouchInputs(): void {
    this.touchP1 = {};
    this.touchP2 = {};
    this.p1Buffer = {};
    this.p2Buffer = {};
    this.p1BufferTicks = {};
    this.p2BufferTicks = {};
  }

  public setTouchAction(player: 1 | 2, action: keyof FighterInputState, pressed: boolean): void {
    const touch = player === 1 ? this.touchP1 : this.touchP2;
    touch[action] = pressed;

    const buffer = player === 1 ? this.p1Buffer : this.p2Buffer;
    const ticks = player === 1 ? this.p1BufferTicks : this.p2BufferTicks;

    // Buffer attack triggers on press for responsive combat feel
    if (pressed) {
      const attackActions: (keyof FighterInputState)[] = [
        'lightAttack',
        'heavyAttack',
        'special',
        'burst',
        'dodge',
        'blockParry'
      ];
      if (attackActions.includes(action)) {
        buffer[action] = true;
        ticks[action] = this.BUFFER_WINDOW;
      }
    } else {
      // Releasing the touch button ends the command immediately
      buffer[action] = false;
      delete ticks[action];
    }
  }

  public consumeAction(player: 1 | 2, action: keyof FighterInputState): void {
    const buffer = player === 1 ? this.p1Buffer : this.p2Buffer;
    const ticks = player === 1 ? this.p1BufferTicks : this.p2BufferTicks;
    buffer[action] = false;
    delete ticks[action];
  }

  public applyP1KeyOverrides(overrides: Record<string, string>): void {
    for (const [action, code] of Object.entries(overrides)) {
      if (action in this.p1Bindings && typeof code === 'string' && code.length > 0) {
        (this.p1Bindings as unknown as Record<string, string[]>)[action] = [code];
      }
    }
  }

  public setP1Binding(action: keyof KeyBindingMap, code: string): void {
    this.p1Bindings[action] = [code];
  }

  private bufferKey(player: 1 | 2, code: string): void {
    const bindings = player === 1 ? this.p1Bindings : this.p2Bindings;
    const buffer = player === 1 ? this.p1Buffer : this.p2Buffer;
    const ticks = player === 1 ? this.p1BufferTicks : this.p2BufferTicks;

    const actionKeys: (keyof FighterInputState)[] = ['lightAttack', 'heavyAttack', 'special', 'dodge', 'burst', 'blockParry', 'ultimate', 'throw'];
    for (const action of actionKeys) {
      if (bindings[action]?.includes(code)) {
        buffer[action] = true;
        ticks[action] = this.BUFFER_WINDOW;
      }
    }
  }

  public updateTicks(): void {
    // Decrement buffer countdowns
    for (const key of Object.keys(this.p1BufferTicks)) {
      this.p1BufferTicks[key]--;
      if (this.p1BufferTicks[key] <= 0) {
        delete this.p1BufferTicks[key];
        (this.p1Buffer as Record<string, boolean>)[key] = false;
      }
    }
    for (const key of Object.keys(this.p2BufferTicks)) {
      this.p2BufferTicks[key]--;
      if (this.p2BufferTicks[key] <= 0) {
        delete this.p2BufferTicks[key];
        (this.p2Buffer as Record<string, boolean>)[key] = false;
      }
    }
  }

  private isActionPressed(bindings: KeyBindingMap, action: keyof KeyBindingMap): boolean {
    const keys = bindings[action];
    if (!keys) return false;
    for (const k of keys) {
      if (this.activeKeys.has(k)) return true;
    }
    return false;
  }

  public getPlayerInput(player: 1 | 2): FighterInputState {
    const bindings = player === 1 ? this.p1Bindings : this.p2Bindings;
    const touch = player === 1 ? this.touchP1 : this.touchP2;
    const buffer = player === 1 ? this.p1Buffer : this.p2Buffer;

    // Check Gamepad if available
    let gpLeft = false, gpRight = false, gpUp = false, gpDown = false;
    let gpLight = false, gpHeavy = false, gpBlock = false, gpSpecial = false, gpDodge = false, gpBurst = false;

    if (typeof navigator !== 'undefined' && navigator.getGamepads) {
      const pads = navigator.getGamepads();
      const padIndex = player - 1;
      const pad = pads[padIndex];
      if (pad && pad.connected) {
        // Dpad / Left stick
        gpLeft = (pad.axes[0] < -0.4) || (pad.buttons[14]?.pressed ?? false);
        gpRight = (pad.axes[0] > 0.4) || (pad.buttons[15]?.pressed ?? false);
        gpUp = (pad.axes[1] < -0.4) || (pad.buttons[12]?.pressed ?? false);
        gpDown = (pad.axes[1] > 0.4) || (pad.buttons[13]?.pressed ?? false);

        // Buttons
        gpLight = pad.buttons[0]?.pressed ?? false;      // A / Cross
        gpHeavy = pad.buttons[2]?.pressed ?? false;      // X / Square
        gpBlock = (pad.buttons[4]?.pressed ?? false) || (pad.buttons[6]?.pressed ?? false); // LB / LT
        gpSpecial = pad.buttons[1]?.pressed ?? false;    // B / Circle
        gpDodge = pad.buttons[3]?.pressed ?? false;      // Y / Triangle
        gpBurst = (pad.buttons[5]?.pressed ?? false) || (pad.buttons[7]?.pressed ?? false); // RB / RT
      }
    }

    const state: FighterInputState = {
      left: this.isActionPressed(bindings, 'left') || Boolean(touch.left) || gpLeft,
      right: this.isActionPressed(bindings, 'right') || Boolean(touch.right) || gpRight,
      up: this.isActionPressed(bindings, 'up') || Boolean(touch.up) || gpUp,
      down: this.isActionPressed(bindings, 'down') || Boolean(touch.down) || gpDown,
      lightAttack: this.isActionPressed(bindings, 'lightAttack') || Boolean(touch.lightAttack) || Boolean(buffer.lightAttack) || gpLight,
      heavyAttack: this.isActionPressed(bindings, 'heavyAttack') || Boolean(touch.heavyAttack) || Boolean(buffer.heavyAttack) || gpHeavy,
      blockParry: this.isActionPressed(bindings, 'blockParry') || Boolean(touch.blockParry) || Boolean(buffer.blockParry) || gpBlock,
      special: this.isActionPressed(bindings, 'special') || Boolean(touch.special) || Boolean(buffer.special) || gpSpecial,
      dodge: this.isActionPressed(bindings, 'dodge') || Boolean(touch.dodge) || Boolean(buffer.dodge) || gpDodge,
      burst: this.isActionPressed(bindings, 'burst') || Boolean(touch.burst) || Boolean(buffer.burst) || gpBurst,
      ultimate: this.isActionPressed(bindings, 'ultimate') || Boolean(touch.ultimate) || Boolean(buffer.ultimate) || (gpSpecial && gpHeavy),
      throw: this.isActionPressed(bindings, 'throw') || Boolean(touch.throw) || Boolean(buffer.throw)
    };

    return state;
  }
}

export const inputManager = new InputManager();
