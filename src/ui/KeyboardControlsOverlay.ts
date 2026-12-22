import { inputManager } from '../input/InputManager';

export function formatKeyCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code === 'Space') return 'ESP';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  return code;
}

export function isTouchPrimaryViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return coarse || window.innerWidth < 768;
}

export class KeyboardControlsOverlay {
  private container: HTMLDivElement | null = null;
  private fullPanel: HTMLDivElement | null = null;
  private miniPill: HTMLButtonElement | null = null;
  public isVisible: boolean = false;
  public isMinimized: boolean = false;

  private keyListener?: (e: KeyboardEvent) => void;
  private resizeListener?: () => void;

  constructor() {
    if (typeof document !== 'undefined') {
      this.createDom();
      this.bindEvents();
    }
  }

  private getBindingLabel(action: keyof typeof inputManager.p1Bindings): string {
    const keys = inputManager.p1Bindings[action];
    return keys && keys.length > 0 ? formatKeyCode(keys[0]) : '?';
  }

  private createDom(): void {
    const root = document.createElement('div');
    root.id = 'pc-controls-overlay';
    root.style.cssText = `
      position: fixed;
      bottom: 10px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 60;
      display: none;
      pointer-events: none;
      font-family: 'Courier New', Courier, monospace;
      user-select: none;
    `;

    // Compact full controls bar
    const panel = document.createElement('div');
    panel.id = 'pc-controls-panel';
    panel.style.cssText = `
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 6px 12px;
      background: rgba(5, 10, 20, 0.84);
      border: 1px solid rgba(0, 229, 255, 0.45);
      border-radius: 6px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.65), 0 0 12px rgba(0, 229, 255, 0.14);
      backdrop-filter: blur(6px);
      pointer-events: auto;
      white-space: nowrap;
    `;

    const moveGroup = this.createGroup('MOVIMENTO', '#00e5ff', [
      { key: this.getBindingLabel('left'), label: 'Esq' },
      { key: this.getBindingLabel('right'), label: 'Dir' },
      { key: this.getBindingLabel('up'), label: 'Pular' },
      { key: this.getBindingLabel('down'), label: 'Agachar' }
    ]);

    const divider = document.createElement('div');
    divider.style.cssText = 'width: 1px; height: 22px; background: rgba(0, 229, 255, 0.25);';

    const combatGroup = this.createGroup('COMBATE', '#ffaa00', [
      { key: this.getBindingLabel('lightAttack'), label: 'Leve' },
      { key: this.getBindingLabel('heavyAttack'), label: 'Pesado' },
      { key: this.getBindingLabel('special'), label: 'Esp.' },
      { key: this.getBindingLabel('blockParry'), label: 'Def/Parry' },
      { key: this.getBindingLabel('dodge'), label: 'Esquiva' },
      { key: this.getBindingLabel('throw'), label: 'Agarrão' },
      { key: this.getBindingLabel('burst'), label: 'Ruptura' },
      { key: this.getBindingLabel('ultimate'), label: 'Overdrive', accent: '#c300ff' }
    ]);

    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'pc-controls-toggle-btn';
    toggleBtn.textContent = '[C] Ocultar';
    toggleBtn.style.cssText = `
      background: rgba(0, 229, 255, 0.12);
      color: #88d8f0;
      border: 1px solid rgba(0, 229, 255, 0.35);
      border-radius: 4px;
      padding: 3px 7px;
      font-family: inherit;
      font-size: 10px;
      font-weight: bold;
      cursor: pointer;
    `;
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMinimized();
    });

    panel.appendChild(moveGroup);
    panel.appendChild(divider);
    panel.appendChild(combatGroup);
    panel.appendChild(toggleBtn);

    // Minimized restore pill
    const pill = document.createElement('button');
    pill.id = 'pc-controls-restore-pill';
    pill.textContent = '[C] CONTROLES';
    pill.style.cssText = `
      display: none;
      pointer-events: auto;
      background: rgba(5, 10, 20, 0.85);
      color: #00e5ff;
      border: 1px solid rgba(0, 229, 255, 0.5);
      border-radius: 4px;
      padding: 4px 10px;
      font-family: inherit;
      font-size: 10px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
    `;
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMinimized();
    });

    root.appendChild(panel);
    root.appendChild(pill);

    const mount = document.getElementById('game-container') || document.body;
    mount.appendChild(root);

    this.container = root;
    this.fullPanel = panel;
    this.miniPill = pill;
  }

  private createGroup(
    title: string,
    titleColor: string,
    items: Array<{ key: string; label: string; accent?: string }>
  ): HTMLDivElement {
    const group = document.createElement('div');
    group.style.cssText = 'display: flex; align-items: center; gap: 8px;';

    const header = document.createElement('span');
    header.textContent = title;
    header.style.cssText = `
      font-size: 9px;
      font-weight: 900;
      letter-spacing: 0.8px;
      color: ${titleColor};
      margin-right: 2px;
    `;
    group.appendChild(header);

    for (const item of items) {
      const chip = document.createElement('span');
      chip.style.cssText = 'display: inline-flex; align-items: center; gap: 4px; font-size: 10px; color: #d6e6f5;';

      const kbd = document.createElement('kbd');
      kbd.textContent = item.key;
      const borderCol = item.accent || '#00e5ff';
      kbd.style.cssText = `
        display: inline-block;
        padding: 1px 5px;
        min-width: 18px;
        text-align: center;
        font-family: inherit;
        font-size: 10px;
        font-weight: 900;
        color: #ffffff;
        background: rgba(16, 28, 48, 0.95);
        border: 1px solid ${borderCol};
        border-bottom-width: 2px;
        border-radius: 3px;
        box-shadow: 0 0 6px ${borderCol}44;
      `;

      const lbl = document.createElement('span');
      lbl.textContent = item.label;

      chip.appendChild(kbd);
      chip.appendChild(lbl);
      group.appendChild(chip);
    }

    return group;
  }

  private bindEvents(): void {
    this.keyListener = (e: KeyboardEvent) => {
      if (this.isVisible && e.code === 'KeyC') {
        this.toggleMinimized();
      }
    };
    this.resizeListener = () => this.applyVisibility();

    window.addEventListener('keydown', this.keyListener);
    window.addEventListener('resize', this.resizeListener);
  }

  public setVisible(visible: boolean): void {
    this.isVisible = visible;
    this.applyVisibility();
  }

  public toggleMinimized(): void {
    this.isMinimized = !this.isMinimized;
    this.applyVisibility();
  }

  public applyVisibility(): void {
    if (!this.container || !this.fullPanel || !this.miniPill) return;
    const shouldShow = this.isVisible && !isTouchPrimaryViewport();
    this.container.style.display = shouldShow ? 'block' : 'none';
    if (shouldShow) {
      this.fullPanel.style.display = this.isMinimized ? 'none' : 'flex';
      this.miniPill.style.display = this.isMinimized ? 'inline-block' : 'none';
    }
  }

  public destroy(): void {
    if (this.keyListener) window.removeEventListener('keydown', this.keyListener);
    if (this.resizeListener) window.removeEventListener('resize', this.resizeListener);
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}
