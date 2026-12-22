/**
 * NULL//SHIFT — Credits Scene (driven by single source of truth Credits.ts)
 * Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
 */
import { Scene } from './Scene';
import { PROJECT_CREDITS, openExternalUrlSafely } from '../core/Credits';
import { getVirtualCanvasCoords, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';
import { soundSystem } from '../core/SoundSystem';

export class CreditsScene implements Scene {
  private onBack: () => void;
  private isPostArcade: boolean;
  private tick: number = 0;
  private keyHandler?: (e: KeyboardEvent) => void;
  private pointerHandler?: (e: MouseEvent | PointerEvent) => void;

  constructor(onBack: () => void, isPostArcade: boolean = false) {
    this.onBack = onBack;
    this.isPostArcade = isPostArcade;
  }

  public init(): void {
    this.keyHandler = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space' || e.code === 'Backspace') {
        soundSystem.playSfx('ui_back');
        this.onBack();
      } else if (e.code === 'KeyW' || e.code === 'KeyS') {
        // Optional shortcut ignored
      }
    };

    this.pointerHandler = (e: MouseEvent | PointerEvent) => {
      const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
      if (!canvas) return;
      const coords = getVirtualCanvasCoords(canvas, e.clientX, e.clientY);

      // Click on Bytea TechLab Website Pill
      if (coords.x >= 145 && coords.x <= 335 && coords.y >= 174 && coords.y <= 198) {
        soundSystem.playSfx('menu_select');
        openExternalUrlSafely(PROJECT_CREDITS.websiteUrl);
        return;
      }

      // Click on Skip / Back Button
      if (coords.x >= 165 && coords.x <= 315 && coords.y >= 216 && coords.y <= 240) {
        soundSystem.playSfx('ui_back');
        this.onBack();
      }
    };

    window.addEventListener('keydown', this.keyHandler);
    window.addEventListener('pointerdown', this.pointerHandler);
  }

  public updateTick(): void {
    this.tick++;
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const w = VIRTUAL_WIDTH;
    const h = VIRTUAL_HEIGHT;

    ctx.save();
    ctx.fillStyle = '#040711';
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 8;
    ctx.fillText(
      this.isPostArcade ? 'CRÉDITOS FINAIS // NULL//SHIFT' : 'CRÉDITOS & AUTORIA',
      w / 2,
      28
    );
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#172338';
    ctx.fillRect(w / 2 - 110, 35, 220, 1.5);

    // Main Credits Card
    ctx.fillStyle = 'rgba(10, 16, 28, 0.9)';
    ctx.fillRect(36, 46, 408, 120);
    ctx.strokeStyle = '#1f3654';
    ctx.strokeRect(36, 46, 408, 120);

    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      `${PROJECT_CREDITS.projectName} v${PROJECT_CREDITS.version} — ${PROJECT_CREDITS.studioName}`,
      w / 2,
      64
    );

    ctx.font = '8.5px sans-serif';
    ctx.fillStyle = '#a8d4f5';
    ctx.fillText(
      `Autor: ${PROJECT_CREDITS.authorFullName} (${PROJECT_CREDITS.authorDisplayName})`,
      w / 2,
      82
    );

    ctx.font = '7.8px sans-serif';
    ctx.fillStyle = '#d0e4f7';
    ctx.fillText(PROJECT_CREDITS.aiDevelopmentNote, w / 2, 100);
    ctx.fillText(PROJECT_CREDITS.conceptArtNote, w / 2, 115);

    ctx.font = '7.5px monospace';
    ctx.fillStyle = '#7fa2c4';
    ctx.fillText(
      `Licença: ${PROJECT_CREDITS.licenseName}  |  Repositório: ${PROJECT_CREDITS.repositoryUrl}`,
      w / 2,
      134
    );
    ctx.fillText(PROJECT_CREDITS.copyrightLine, w / 2, 150);

    // Website Link Pill
    ctx.fillStyle = 'rgba(0, 229, 255, 0.14)';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(145, 174, 190, 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 8.5px "Courier New", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.fillText(`🌐 ${PROJECT_CREDITS.websiteDisplay} ↗`, w / 2, 189);

    // Back / Skip Button
    ctx.fillStyle = 'rgba(255, 0, 85, 0.18)';
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(165, 216, 150, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 8.5px monospace';
    ctx.fillStyle = '#ff88aa';
    ctx.fillText(this.isPostArcade ? '[ESC / ENTER] PULAR' : '[ESC / ENTER] VOLTAR', w / 2, 231);

    ctx.font = '7px monospace';
    ctx.fillStyle = '#4a6380';
    ctx.fillText('Agradecimentos: comunidade indie de jogos de luta e ecossistema open-source.', w / 2, 258);

    ctx.restore();
  }

  public destroy(): void {
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    if (this.pointerHandler) window.removeEventListener('pointerdown', this.pointerHandler);
  }
}
