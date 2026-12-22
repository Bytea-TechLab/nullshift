import { Scene } from './Scene';
import { soundSystem } from '../core/SoundSystem';
import { getVirtualCanvasCoords, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';
import { PROJECT_CREDITS, openExternalUrlSafely } from '../core/Credits';
import { Fighter } from '../combat/Fighter';
import { VANTA_STATS } from '../characters/roster';
import { SpriteGenerator } from '../rendering/SpriteGenerator';
import { ARENAS } from '../arenas/neon09';

export class TitleScene implements Scene {
  private tick: number = 0;
  private heroFighter: Fighter;
  private onStart: () => void;
  private clickListener?: (e: Event) => void;
  private keyListener?: (e: KeyboardEvent) => void;

  constructor(onStart: () => void) {
    this.onStart = onStart;
    this.heroFighter = new Fighter(1, VANTA_STATS, 0, 0, -1);
  }

  public init(): void {
    const triggerStart = (e?: Event) => {
      if (e && (e instanceof MouseEvent || e instanceof PointerEvent)) {
        const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
        if (canvas) {
          const coords = getVirtualCanvasCoords(canvas, e.clientX, e.clientY);
          // Discreet Bytea TechLab link area at bottom-left
          if (coords.x >= 20 && coords.x <= 215 && coords.y >= 248 && coords.y <= 268) {
            e.preventDefault();
            openExternalUrlSafely(PROJECT_CREDITS.websiteUrl);
            return;
          }
        }
      }
      if (e) {
        e.preventDefault();
      }
      soundSystem.init();
      soundSystem.playSfx('menu_select');
      soundSystem.startMusic();
      this.onStart();
    };

    this.clickListener = (e: Event) => triggerStart(e);
    this.keyListener = (e: KeyboardEvent) => triggerStart(e);

    window.addEventListener('pointerdown', this.clickListener);
    window.addEventListener('keydown', this.keyListener, { once: true });
  }

  public updateTick(): void {
    this.tick++;
    this.heroFighter.stateTick++;
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const width = VIRTUAL_WIDTH;
    const height = VIRTUAL_HEIGHT;

    // Background Cyber Grid
    ctx.save();
    ctx.fillStyle = '#03050c';
    ctx.fillRect(0, 0, width, height);

    // Grid lines with subtle perspective pulse
    ctx.strokeStyle = '#091524';
    ctx.lineWidth = 1;
    const gridScroll = (this.tick * 0.4) % 30;
    for (let x = 0; x < width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = gridScroll; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Atmospheric Cyber Glow behind Logo
    const glow = ctx.createRadialGradient(width / 2, 110, 12, width / 2, 110, 165);
    glow.addColorStop(0, 'rgba(0, 229, 255, 0.22)');
    glow.addColorStop(0.55, 'rgba(255, 0, 85, 0.08)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Floating holographic particles
    for (let i = 0; i < 24; i++) {
      const px = ((i * 67 + this.tick * (0.3 + (i % 3) * 0.2)) % width);
      const py = ((i * 43 + Math.sin(this.tick * 0.03 + i) * 18) % height);
      ctx.fillStyle = i % 3 === 0 ? '#00f3ff' : (i % 3 === 1 ? '#ff0055' : '#c300ff');
      ctx.globalAlpha = 0.45;
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.globalAlpha = 1.0;

    // Hero Layout (Reference 1): Left-aligned bold typography + Right-side animated hero + Bottom arena strip
    const glitchX = Math.random() < 0.04 ? (Math.random() - 0.5) * 4 : 0;

    // Right-side animated VANTA hero preview with energy halo
    ctx.save();
    ctx.translate(362, 178);
    ctx.scale(1.65, 1.65);
    SpriteGenerator.drawFighter(ctx, this.heroFighter);
    ctx.restore();

    // Left Hero Column
    ctx.textAlign = 'left';
    ctx.font = 'bold 7.5px "Courier New", monospace';
    ctx.fillStyle = '#00aacc';
    ctx.fillText('PROTOCOLO DE COMBATE 1V1', 26, 52);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(154, 49, 44, 1);

    // Main Logo (2-tone sci-fi hero)
    ctx.font = '900 32px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 14;
    ctx.fillText('NULL//', 24 + glitchX, 86);
    ctx.fillStyle = '#00f3ff';
    ctx.fillText('SHIFT', 24 + glitchX, 118);
    ctx.shadowBlur = 0;

    ctx.font = '8px sans-serif';
    ctx.fillStyle = '#9bb8d6';
    ctx.fillText('Duelos táticos 60Hz, Overdrives cinematográficos e Modo Arcade.', 26, 136);

    // Capsule CTA Button (Reference 1 pill style)
    const pulse = 0.7 + Math.sin(this.tick * 0.1) * 0.3;
    ctx.fillStyle = `rgba(0, 229, 255, ${0.14 + pulse * 0.1})`;
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(26, 148, 168, 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 9px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('▶  INICIAR COMBATE  →', 42, 163);

    // Bottom Arena Gallery Strip (Reference 1 featured cards)
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = '#5f7d9e';
    ctx.fillText('ARENAS EM DESTAQUE', 26, 198);
    ctx.fillRect(118, 195, 65, 1);

    const arenaTags = ['Estação Orbital', 'Reator Quântico', 'Torre da Tempestade', 'Nexo da Singularidade'];
    ARENAS.forEach((arena, idx) => {
      const cx = 26 + idx * 108;
      const cy = 204;
      const cw = 100;
      const ch = 42;
      ctx.fillStyle = arena.skyBottom;
      ctx.strokeStyle = `${arena.accentColor}88`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = arena.accentColor;
      ctx.fillRect(cx + 6, cy + 8, 18, 2);
      ctx.font = 'bold 7.5px monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(arena.name, cx + 6, cy + 23);
      ctx.font = '6.5px sans-serif';
      ctx.fillStyle = '#8fa8c2';
      ctx.fillText(arenaTags[idx] || arena.name, cx + 6, cy + 34);
    });

    // Discreet Brand & Version Footer (Single Source of Truth: Credits.ts)
    ctx.textAlign = 'left';
    ctx.font = '7.5px "Courier New", monospace';
    ctx.fillStyle = '#56789c';
    ctx.fillText(`${PROJECT_CREDITS.studioName}  •  ${PROJECT_CREDITS.websiteDisplay} ↗`, 26, 260);

    ctx.textAlign = 'right';
    ctx.font = '7.5px "Courier New", monospace';
    ctx.fillStyle = '#3a5470';
    ctx.fillText(`v${PROJECT_CREDITS.version} // CLIQUE OU APERTE QUALQUER TECLA • [F11] TELA CHEIA`, width - 22, 260);

    ctx.restore();
  }

  public destroy(): void {
    if (this.clickListener) {
      window.removeEventListener('click', this.clickListener);
      window.removeEventListener('pointerdown', this.clickListener);
    }
    if (this.keyListener) window.removeEventListener('keydown', this.keyListener);
  }
}
