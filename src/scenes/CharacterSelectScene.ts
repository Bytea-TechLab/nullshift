import { Scene } from './Scene';
import { ROSTER } from '../characters/roster';
import { FighterStats } from '../combat/Types';
import { Fighter } from '../combat/Fighter';
import { SpriteGenerator } from '../rendering/SpriteGenerator';
import { soundSystem } from '../core/SoundSystem';
import { getVirtualCanvasCoords, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';
import { ARENAS, ArenaDefinition } from '../arenas/neon09';
import { AIDifficulty, AI_DIFFICULTY_LABELS } from '../ai/CPUFighterAI';

export class CharacterSelectScene implements Scene {
  private p1Index: number = 0;
  private p2Index: number = 1;
  private arenaIndex: number = 0;
  private p1Locked: boolean = false;
  private p2Locked: boolean = false;
  private isTraining: boolean;
  private cpuDifficulty: AIDifficulty | null;
  private previewFighters: Fighter[] = [];

  private onConfirmMatch: (p1Stats: FighterStats, p2Stats: FighterStats, arena: ArenaDefinition) => void;
  private onBack: () => void;

  private keyHandler?: (e: KeyboardEvent) => void;
  private pointerHandler?: (e: MouseEvent | PointerEvent) => void;
  private confirmTimer: number | null = null;

  constructor(
    isTraining: boolean,
    onConfirm: (p1: FighterStats, p2: FighterStats, arena: ArenaDefinition) => void,
    onBack: () => void,
    cpuDifficulty: AIDifficulty | null = null
  ) {
    this.isTraining = isTraining;
    this.cpuDifficulty = cpuDifficulty;
    this.onConfirmMatch = onConfirm;
    this.onBack = onBack;
  }

  public init(): void {
    this.previewFighters = ROSTER.map((char, idx) => new Fighter((idx % 2 + 1) as 1 | 2, char, 0, 0, 1));
    if (this.isTraining) {
      this.p2Locked = true;
    }

    this.keyHandler = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        this.onBack();
        return;
      }

      // Arena cycling with W / S or Tab
      if (e.code === 'KeyW' || e.code === 'KeyS' || e.code === 'Tab') {
        e.preventDefault();
        this.arenaIndex = (this.arenaIndex + 1) % ARENAS.length;
        soundSystem.playSfx('menu_select');
        return;
      }

      // Player 1 navigation
      if (!this.p1Locked) {
        if (e.code === 'KeyA' || (this.cpuDifficulty !== null && e.code === 'ArrowLeft')) {
          this.p1Index = (this.p1Index - 1 + ROSTER.length) % ROSTER.length;
          soundSystem.playSfx('menu_select');
        } else if (e.code === 'KeyD' || (this.cpuDifficulty !== null && e.code === 'ArrowRight')) {
          this.p1Index = (this.p1Index + 1) % ROSTER.length;
          soundSystem.playSfx('menu_select');
        } else if (e.code === 'KeyF' || e.code === 'Space' || ((this.isTraining || this.cpuDifficulty !== null) && e.code === 'Enter')) {
          this.p1Locked = true;
          soundSystem.playSfx('sword_light');
          if (this.cpuDifficulty !== null) {
            // Auto-pick a different fighter for CPU by default, or allow P1 to confirm CPU next
            if (this.p2Index === this.p1Index) {
              this.p2Index = (this.p1Index + 1) % ROSTER.length;
            }
          }
          this.checkBothReady();
        }
        return;
      }

      // Player 2 / CPU opponent selection
      if (!this.isTraining && !this.p2Locked) {
        if (e.code === 'ArrowLeft' || (this.cpuDifficulty !== null && e.code === 'KeyA')) {
          this.p2Index = (this.p2Index - 1 + ROSTER.length) % ROSTER.length;
          soundSystem.playSfx('menu_select');
        } else if (e.code === 'ArrowRight' || (this.cpuDifficulty !== null && e.code === 'KeyD')) {
          this.p2Index = (this.p2Index + 1) % ROSTER.length;
          soundSystem.playSfx('menu_select');
        } else if (e.code === 'KeyJ' || e.code === 'Numpad1' || e.code === 'Enter' || (this.cpuDifficulty !== null && (e.code === 'KeyF' || e.code === 'Space'))) {
          this.p2Locked = true;
          soundSystem.playSfx('heavy_punch');
          this.checkBothReady();
        }
      }
    };

    this.pointerHandler = (e: MouseEvent | PointerEvent) => {
      const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
      if (!canvas) return;
      const coords = getVirtualCanvasCoords(canvas, e.clientX, e.clientY);
      const clickX = coords.x;
      const clickY = coords.y;

      // Arena selector pill click (top-right)
      if (clickX >= 315 && clickX <= 465 && clickY >= 12 && clickY <= 34) {
        this.arenaIndex = (this.arenaIndex + 1) % ARENAS.length;
        soundSystem.playSfx('menu_select');
        return;
      }

      // Click on centered 2x2 character grid slots
      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cardX = 166 + col * 76;
        const cardY = 56 + row * 56;
        if (clickX >= cardX && clickX <= cardX + 70 && clickY >= cardY && clickY <= cardY + 50) {
          if (!this.p1Locked) {
            this.p1Index = i;
            this.p1Locked = true;
            soundSystem.playSfx('sword_light');
            if (this.isTraining) {
              this.checkBothReady();
            }
            return;
          } else if (!this.p2Locked) {
            this.p2Index = i;
            this.p2Locked = true;
            soundSystem.playSfx('heavy_punch');
            this.checkBothReady();
            return;
          }
        }
      }
    };

    window.addEventListener('keydown', this.keyHandler);
    window.addEventListener('pointerdown', this.pointerHandler);
  }

  private checkBothReady(): void {
    if (this.p1Locked && this.p2Locked && this.confirmTimer === null) {
      soundSystem.playSfx('announcer_fight');
      this.confirmTimer = window.setTimeout(() => {
        this.confirmTimer = null;
        this.onConfirmMatch(ROSTER[this.p1Index], ROSTER[this.p2Index], ARENAS[this.arenaIndex]);
      }, 350);
    }
  }

  public updateTick(): void {
    for (const f of this.previewFighters) {
      f.stateTick++;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const width = VIRTUAL_WIDTH;
    const height = VIRTUAL_HEIGHT;
    const activeArena = ARENAS[this.arenaIndex];

    ctx.save();
    ctx.fillStyle = '#040711';
    ctx.fillRect(0, 0, width, height);

    // KOF-Inspired Reference 3 Layout: P1 Left Showcase | Center 2x2 Grid | P2 Right Showcase
    const p1Char = ROSTER[this.p1Index];
    const p2Char = ROSTER[this.p2Index];

    // Top Header Bar
    ctx.textAlign = 'left';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(this.p1Locked ? 'PLAYER 1 // PRONTO' : 'PLAYER 1', 18, 22);

    ctx.textAlign = 'center';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    const modeLabel = this.isTraining
      ? 'TREINO'
      : this.cpuDifficulty
        ? `VS IA (${AI_DIFFICULTY_LABELS[this.cpuDifficulty]})`
        : 'VERSUS 1V1';
    ctx.fillText(modeLabel, width / 2, 20);

    ctx.textAlign = 'right';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillStyle = '#ff0055';
    const p2Header = this.isTraining
      ? 'MANEQUIM'
      : this.cpuDifficulty
        ? (this.p2Locked ? 'IA // PRONTA' : 'OPONENTE IA')
        : (this.p2Locked ? 'PLAYER 2 // PRONTO' : 'PLAYER 2');
    ctx.fillText(p2Header, width - 18, 22);

    // Arena Selector Pill (top center below mode label)
    ctx.fillStyle = 'rgba(10, 18, 32, 0.9)';
    ctx.fillRect(166, 28, 148, 18);
    ctx.strokeStyle = activeArena.accentColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(166, 28, 148, 18);
    ctx.textAlign = 'center';
    ctx.font = 'bold 7.5px monospace';
    ctx.fillStyle = activeArena.accentColor;
    ctx.fillText(`ARENA [W/S]: ${activeArena.name}`, width / 2, 40);

    // LEFT P1 ENLARGED PREVIEW
    if (this.previewFighters[this.p1Index]) {
      ctx.save();
      ctx.translate(82, 162);
      ctx.scale(1.42, 1.42);
      SpriteGenerator.drawFighter(ctx, this.previewFighters[this.p1Index]);
      ctx.restore();
    }
    // P1 Chamfered Nameplate
    ctx.fillStyle = 'rgba(0, 229, 255, 0.16)';
    ctx.fillRect(14, 166, 136, 20);
    ctx.fillStyle = p1Char.energyColor;
    ctx.fillRect(14, 166, 3, 20);
    ctx.textAlign = 'left';
    ctx.font = '900 10px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(p1Char.name, 22, 178);
    ctx.font = '7px sans-serif';
    ctx.fillStyle = '#88bbee';
    ctx.fillText(p1Char.title, 22, 185);

    // RIGHT P2 ENLARGED PREVIEW (facing left)
    if (this.previewFighters[this.p2Index]) {
      ctx.save();
      ctx.translate(398, 162);
      ctx.scale(-1.42, 1.42);
      SpriteGenerator.drawFighter(ctx, this.previewFighters[this.p2Index]);
      ctx.restore();
    }
    // P2 Chamfered Nameplate
    ctx.fillStyle = 'rgba(255, 0, 85, 0.16)';
    ctx.fillRect(330, 166, 136, 20);
    ctx.fillStyle = p2Char.energyColor;
    ctx.fillRect(463, 166, 3, 20);
    ctx.textAlign = 'right';
    ctx.font = '900 10px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(p2Char.name, 458, 178);
    ctx.font = '7px sans-serif';
    ctx.fillStyle = '#ff99bb';
    ctx.fillText(p2Char.title, 458, 185);

    // CENTER 2x2 ROSTER GRID
    for (let i = 0; i < ROSTER.length; i++) {
      const char = ROSTER[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cardW = 70;
      const cardH = 50;
      const cardX = 166 + col * 76;
      const cardY = 56 + row * 56;

      const isP1 = this.p1Index === i;
      const isP2 = this.p2Index === i;

      ctx.fillStyle = isP1 || isP2 ? 'rgba(15, 25, 42, 0.94)' : 'rgba(8, 12, 20, 0.78)';
      ctx.fillRect(cardX, cardY, cardW, cardH);

      ctx.strokeStyle = isP1 && isP2 ? '#ffffff' : isP1 ? '#00e5ff' : isP2 ? '#ff0055' : '#1a273b';
      ctx.lineWidth = isP1 || isP2 ? 2 : 1;
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      ctx.fillStyle = char.energyColor;
      ctx.fillRect(cardX, cardY, cardW, 3);

      ctx.textAlign = 'center';
      ctx.font = 'bold 9.5px "Courier New", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(char.name, cardX + cardW / 2, cardY + 22);

      ctx.font = '6.5px sans-serif';
      ctx.fillStyle = '#8aa4bf';
      ctx.fillText(char.title.split(' ')[0], cardX + cardW / 2, cardY + 34);

      if (isP1) {
        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 7.5px monospace';
        ctx.fillText('P1', cardX + 12, cardY + 45);
      }
      if (isP2 && !this.isTraining) {
        ctx.fillStyle = '#ff0055';
        ctx.font = 'bold 7.5px monospace';
        ctx.fillText(this.cpuDifficulty ? 'IA' : 'P2', cardX + cardW - 12, cardY + 45);
      }
    }

    // Selected Fighter Detailed Tactical Info Panel (Bottom)
    const inspectChar = this.p1Locked && !this.isTraining ? p2Char : p1Char;
    ctx.fillStyle = 'rgba(10, 16, 26, 0.92)';
    ctx.fillRect(14, 194, 452, 50);
    ctx.strokeStyle = inspectChar.energyColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 194, 452, 50);

    ctx.textAlign = 'left';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillStyle = inspectChar.energyColor;
    ctx.fillText(
      `${inspectChar.name} // OVERDRIVE: ${inspectChar.moves.ultimate?.name || inspectChar.moves.special.name}`,
      22,
      207
    );

    ctx.font = '7.5px sans-serif';
    ctx.fillStyle = '#d0e4f7';
    ctx.fillText(`PASSIVA [${inspectChar.passiveName || 'COMBATE'}]: ${inspectChar.passiveDesc || ''}`, 22, 220);

    // Compact Stat Bars (VIDA / VELOCIDADE / PODER)
    this.drawStatBar(ctx, 22, 229, 'VIDA', inspectChar.maxHealth / 1200, '#00ff88');
    this.drawStatBar(ctx, 174, 229, 'VEL', inspectChar.walkSpeed / 4.8, '#00e5ff');
    this.drawStatBar(ctx, 326, 229, 'PODER', (inspectChar.moves.ultimate?.damage || 300) / 400, '#ffaa00');

    // Help instructions
    ctx.textAlign = 'center';
    ctx.font = '7.5px monospace';
    ctx.fillStyle = '#536c87';
    ctx.fillText(
      this.p1Locked && !this.isTraining
        ? 'OPONENTE [←/→ ou A/D]  |  [ENTER/F/TOQUE] INICIAR  |  [W/S] ARENA  |  [ESC] VOLTAR'
        : 'P1: [A/D ou TOQUE] LUTADOR  |  [F/ENTER] CONFIRMAR  |  [W/S] ARENA  |  [ESC] VOLTAR',
      width / 2,
      259
    );

    ctx.restore();
  }

  private drawStatBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    label: string,
    ratio: number,
    color: string
  ): void {
    ctx.font = 'bold 7.5px monospace';
    ctx.fillStyle = '#88aacc';
    ctx.fillText(label, x, y + 7);
    ctx.fillStyle = '#111a2b';
    ctx.fillRect(x + 34, y, 82, 8);
    ctx.fillStyle = color;
    ctx.fillRect(x + 34, y, Math.min(82, Math.max(8, 82 * ratio)), 8);
  }

  public destroy(): void {
    if (this.confirmTimer !== null) {
      clearTimeout(this.confirmTimer);
      this.confirmTimer = null;
    }
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    if (this.pointerHandler) window.removeEventListener('pointerdown', this.pointerHandler);
  }
}
