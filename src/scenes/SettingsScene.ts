import { Scene } from './Scene';
import { soundSystem } from '../core/SoundSystem';
import { effectsManager } from '../rendering/EffectsManager';
import { saveManager } from '../core/SaveManager';
import { inputManager, KeyBindingMap } from '../input/InputManager';
import { formatKeyCode } from '../ui/KeyboardControlsOverlay';
import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';

export class SettingsScene implements Scene {
  private onBack: () => void;
  private selectedIndex: number = 0;
  private awaitingKeyAction: keyof KeyBindingMap | null = null;
  private keyListener?: (e: KeyboardEvent) => void;

  private readonly totalItems = 8;

  constructor(onBack: () => void) {
    this.onBack = onBack;
  }

  public init(): void {
    this.keyListener = (e: KeyboardEvent) => {
      if (this.awaitingKeyAction) {
        e.preventDefault();
        if (e.code !== 'Escape') {
          inputManager.setP1Binding(this.awaitingKeyAction, e.code);
          const current = saveManager.getProfile().settings.p1KeyOverrides || {};
          saveManager.updateSettings({
            p1KeyOverrides: { ...current, [this.awaitingKeyAction]: e.code }
          });
          soundSystem.playSfx('menu_select');
        } else {
          soundSystem.playSfx('ui_back');
        }
        this.awaitingKeyAction = null;
        return;
      }

      if (e.code === 'Escape') {
        soundSystem.playSfx('ui_back');
        this.onBack();
        return;
      }

      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.selectedIndex = (this.selectedIndex - 1 + this.totalItems) % this.totalItems;
        soundSystem.playSfx('menu_select');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.selectedIndex = (this.selectedIndex + 1) % this.totalItems;
        soundSystem.playSfx('menu_select');
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        this.adjustSetting(-1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        this.adjustSetting(1);
      } else if (e.code === 'Enter' || e.code === 'Space') {
        if (this.selectedIndex === 7) {
          soundSystem.playSfx('ui_back');
          this.onBack();
        } else if (this.selectedIndex === 6) {
          this.awaitingKeyAction = 'throw';
          soundSystem.playSfx('menu_select');
        } else {
          this.adjustSetting(1);
        }
      }
    };

    window.addEventListener('keydown', this.keyListener);
  }

  private adjustSetting(dir: number): void {
    const clampStep = (val: number) => Math.round(Math.min(1.0, Math.max(0.0, val + dir * 0.1)) * 10) / 10;

    if (this.selectedIndex === 0) {
      soundSystem.masterVolume = clampStep(soundSystem.masterVolume);
      saveManager.updateSettings({ masterVolume: soundSystem.masterVolume });
      soundSystem.playSfx('menu_select');
    } else if (this.selectedIndex === 1) {
      soundSystem.musicVolume = clampStep(soundSystem.musicVolume);
      saveManager.updateSettings({ musicVolume: soundSystem.musicVolume });
      soundSystem.playSfx('menu_select');
    } else if (this.selectedIndex === 2) {
      soundSystem.sfxVolume = clampStep(soundSystem.sfxVolume);
      saveManager.updateSettings({ sfxVolume: soundSystem.sfxVolume });
      soundSystem.playSfx('sword_light');
    } else if (this.selectedIndex === 3) {
      soundSystem.uiVolume = clampStep(soundSystem.uiVolume);
      saveManager.updateSettings({ uiVolume: soundSystem.uiVolume });
      soundSystem.playSfx('menu_select');
    } else if (this.selectedIndex === 4) {
      soundSystem.setMute(!soundSystem.isMuted);
      saveManager.updateSettings({ isMuted: soundSystem.isMuted });
      soundSystem.playSfx('menu_select');
    } else if (this.selectedIndex === 5) {
      const levels = [0, 0.5, 1.0];
      const curIdx = levels.findIndex((v) => Math.abs(v - effectsManager.screenShakeIntensity) < 0.1);
      const next = levels[(Math.max(0, curIdx) + (dir > 0 ? 1 : 2)) % levels.length];
      effectsManager.screenShakeIntensity = next;
      effectsManager.screenShakeEnabled = next > 0;
      saveManager.updateSettings({ screenShakeIntensity: next, screenShakeEnabled: next > 0 });
      soundSystem.playSfx('menu_select');
    }
  }

  public updateTick(): void {}

  public render(ctx: CanvasRenderingContext2D): void {
    const width = VIRTUAL_WIDTH;
    const height = VIRTUAL_HEIGHT;

    ctx.save();
    ctx.fillStyle = '#040711';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.fillText('CONFIGURAÇÕES // ÁUDIO, IMPACTO & TECLAS', width / 2, 24);

    const shakeLabel =
      effectsManager.screenShakeIntensity <= 0
        ? 'DESLIGADO'
        : `${Math.round(effectsManager.screenShakeIntensity * 100)}%`;

    const throwKey = formatKeyCode(inputManager.p1Bindings.throw[0] || 'KeyV');

    const items = [
      `VOLUME GERAL: ${Math.round(soundSystem.masterVolume * 100)}%`,
      `VOLUME MÚSICA: ${Math.round(soundSystem.musicVolume * 100)}%`,
      `VOLUME EFEITOS: ${Math.round(soundSystem.sfxVolume * 100)}%`,
      `VOLUME INTERFACE: ${Math.round(soundSystem.uiVolume * 100)}%`,
      `ÁUDIO MUDO: ${soundSystem.isMuted ? 'SIM' : 'NÃO'}`,
      `TREMOR DE CÂMERA: ${shakeLabel}`,
      this.awaitingKeyAction
        ? 'PRESSIONE A NOVA TECLA PARA AGARRÃO (ESC CANCELA)...'
        : `REMAPEAR AGARRÃO P1: [${throwKey}] (ENTER)`,
      'VOLTAR AO MENU'
    ];

    for (let i = 0; i < items.length; i++) {
      const isSelected = this.selectedIndex === i;
      const y = 36 + i * 23;
      ctx.fillStyle = isSelected ? 'rgba(0, 229, 255, 0.2)' : 'rgba(10, 16, 26, 0.72)';
      ctx.fillRect(width / 2 - 150, y, 300, 19);
      ctx.strokeStyle = isSelected ? '#00f3ff' : '#1c283c';
      ctx.strokeRect(width / 2 - 150, y, 300, 19);

      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = isSelected ? '#ffffff' : '#8899aa';
      ctx.fillText(items[i], width / 2, y + 13);
    }

    // Key reference box
    ctx.fillStyle = 'rgba(8, 12, 20, 0.85)';
    ctx.fillRect(width / 2 - 205, 226, 410, 34);
    ctx.strokeStyle = '#1b2636';
    ctx.strokeRect(width / 2 - 205, 226, 410, 34);

    ctx.font = '7px monospace';
    ctx.fillStyle = '#7a8fa6';
    ctx.fillText(
      `P1: [W,A,S,D] Mover | [F] Leve | [G] Pesado | [T] Parry | [R] Esp | [E] Rupt | [Q] Ult | [${throwKey}] Agarrão`,
      width / 2,
      240
    );
    ctx.fillText(
      'P2: [Setas] Mover | [J] Leve | [K] Pesado | [L] Parry | [U] Esp | [I] Rupt | [Y] Ult | [B] Agarrão',
      width / 2,
      252
    );

    ctx.restore();
  }

  public destroy(): void {
    if (this.keyListener) window.removeEventListener('keydown', this.keyListener);
  }
}
