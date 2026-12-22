import { Scene } from './Scene';
import { FighterStats, FighterActionState } from '../combat/Types';
import { Fighter } from '../combat/Fighter';
import { SpriteGenerator } from '../rendering/SpriteGenerator';
import { CHARACTER_ENDINGS } from '../modes/ArcadeMode';
import { soundSystem } from '../core/SoundSystem';
import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';

export class ArcadeEndingScene implements Scene {
  private playerStats: FighterStats;
  private totalScore: number;
  private previewFighter: Fighter;
  private tick: number = 0;
  private onFinish: () => void;
  private keyHandler?: (e: KeyboardEvent) => void;
  private pointerHandler?: () => void;

  constructor(playerStats: FighterStats, totalScore: number, onFinish: () => void) {
    this.playerStats = playerStats;
    this.totalScore = totalScore;
    this.onFinish = onFinish;
    this.previewFighter = new Fighter(1, playerStats, 0, 0, 1);
    this.previewFighter.transitionTo(FighterActionState.VICTORY);
  }

  public init(): void {
    soundSystem.setMusicTheme('victory');
    soundSystem.setMusicIntensity(1);
    soundSystem.playSfx('round_win');

    this.keyHandler = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
        soundSystem.playSfx('menu_select');
        this.onFinish();
      }
    };
    this.pointerHandler = () => {
      if (this.tick > 30) {
        soundSystem.playSfx('menu_select');
        this.onFinish();
      }
    };
    window.addEventListener('keydown', this.keyHandler);
    window.addEventListener('pointerdown', this.pointerHandler);
  }

  public updateTick(): void {
    this.tick++;
    this.previewFighter.stateTick++;
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const w = VIRTUAL_WIDTH;
    const h = VIRTUAL_HEIGHT;
    const ending = CHARACTER_ENDINGS[this.playerStats.id] || CHARACTER_ENDINGS.vanta;
    const rank = this.totalScore >= 8500 ? 'NULL//S' : (this.totalScore >= 6000 ? 'S' : (this.totalScore >= 4000 ? 'A' : 'B'));

    ctx.save();
    ctx.fillStyle = '#04060f';
    ctx.fillRect(0, 0, w, h);

    // Radiant character energy halo
    const grad = ctx.createRadialGradient(110, 145, 10, 110, 145, 120);
    grad.addColorStop(0, `${this.playerStats.energyColor}44`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Animated Victorious Fighter on Left
    ctx.save();
    ctx.translate(105, 198);
    ctx.scale(1.5, 1.5);
    SpriteGenerator.drawFighter(ctx, this.previewFighter);
    ctx.restore();

    // Header
    ctx.textAlign = 'left';
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#ffaa00';
    ctx.fillText('MODO ARCADE CONCLUÍDO // NULL//OMEGA DERROTADO', 190, 42);

    ctx.font = '900 18px "Courier New", monospace';
    ctx.fillStyle = this.playerStats.energyColor;
    ctx.shadowColor = this.playerStats.energyColor;
    ctx.shadowBlur = 10;
    ctx.fillText(ending.headline, 190, 66);
    ctx.shadowBlur = 0;

    // Narrative Epilogue Box
    ctx.fillStyle = 'rgba(10, 16, 28, 0.85)';
    ctx.fillRect(190, 78, 265, 84);
    ctx.strokeStyle = this.playerStats.energyColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(190, 78, 265, 84);

    ctx.font = '8.5px sans-serif';
    ctx.fillStyle = '#ddeeff';
    ending.lines.forEach((line, idx) => {
      ctx.fillText(line, 198, 98 + idx * 22, 250);
    });

    // Final Score & Rank
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`PONTUAÇÃO ARCADE: ${this.totalScore}`, 190, 184);

    ctx.font = '900 16px "Courier New", monospace';
    ctx.fillStyle = '#ffff00';
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 8;
    ctx.fillText(`RANK FINAL: ${rank}`, 190, 206);
    ctx.shadowBlur = 0;

    // Footer prompt
    if (Math.floor(this.tick / 28) % 2 === 0) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#88ccee';
      ctx.fillText('[ENTER / TOQUE] VOLTAR AO MENU PRINCIPAL', w / 2, 250);
    }

    ctx.restore();
  }

  public destroy(): void {
    soundSystem.setMusicTheme('menu');
    soundSystem.setMusicIntensity(0);
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    if (this.pointerHandler) window.removeEventListener('pointerdown', this.pointerHandler);
  }
}
