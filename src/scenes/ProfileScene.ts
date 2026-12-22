import { Scene } from './Scene';
import { ACHIEVEMENTS, saveManager } from '../core/SaveManager';
import { ROSTER } from '../characters/roster';
import { soundSystem } from '../core/SoundSystem';
import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';

export class ProfileScene implements Scene {
  private onBack: () => void;
  private keyListener?: (e: KeyboardEvent) => void;
  private pointerListener?: () => void;

  constructor(onBack: () => void) {
    this.onBack = onBack;
  }

  public init(): void {
    this.keyListener = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space' || e.code === 'Backspace') {
        soundSystem.playSfx('menu_select');
        this.onBack();
      }
    };
    this.pointerListener = () => {
      soundSystem.playSfx('menu_select');
      this.onBack();
    };
    window.addEventListener('keydown', this.keyListener);
    window.addEventListener('pointerdown', this.pointerListener);
  }

  public updateTick(): void {}

  public render(ctx: CanvasRenderingContext2D): void {
    const w = VIRTUAL_WIDTH;
    const h = VIRTUAL_HEIGHT;
    const profile = saveManager.getProfile();
    const s = profile.stats;

    ctx.save();
    ctx.fillStyle = '#040711';
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 8;
    ctx.fillText('PERFIL & PROGRESSÃO // NULL//SHIFT', w / 2, 28);
    ctx.shadowBlur = 0;

    // Left panel: Lifetime Telemetry
    ctx.fillStyle = 'rgba(10, 16, 28, 0.88)';
    ctx.fillRect(20, 42, 210, 118);
    ctx.strokeStyle = '#1f3654';
    ctx.strokeRect(20, 42, 210, 118);

    ctx.textAlign = 'left';
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#00e5ff';
    ctx.fillText('ESTATÍSTICAS DE COMBATE', 28, 56);

    ctx.font = '8.5px monospace';
    ctx.fillStyle = '#d8e8f8';
    const winRate = s.matchesPlayed > 0 ? Math.round((s.matchesWon / s.matchesPlayed) * 100) : 0;
    const statLines = [
      `PARTIDAS: ${s.matchesPlayed}  (VIT: ${s.matchesWon} / ${winRate}%)`,
      `DANO TOTAL: ${s.totalDamageDealt}`,
      `MAIOR COMBO: ${s.highestCombo} HITS`,
      `PARRIES PERFEITOS: ${s.totalParries}`,
      `OVERDRIVES ATIVADOS: ${s.totalOverdrives}`,
      `ARCADE CONCLUÍDOS: ${s.arcadeClears} (MAX: ${s.bestArcadeScore})`
    ];
    statLines.forEach((line, idx) => {
      ctx.fillText(line, 28, 74 + idx * 14);
    });

    // Right panel: Fighter Arcade Completion Badges
    ctx.fillStyle = 'rgba(10, 16, 28, 0.88)';
    ctx.fillRect(242, 42, 218, 118);
    ctx.strokeStyle = '#1f3654';
    ctx.strokeRect(242, 42, 218, 118);

    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#ffaa00';
    ctx.fillText('FINAIS DO ARCADE DESBLOQUEADOS', 250, 56);

    ROSTER.forEach((char, idx) => {
      const cleared = profile.clearedFighters.includes(char.id);
      const y = 74 + idx * 21;
      ctx.fillStyle = cleared ? 'rgba(0, 255, 136, 0.14)' : 'rgba(20, 28, 42, 0.6)';
      ctx.fillRect(250, y - 10, 202, 16);
      ctx.strokeStyle = cleared ? '#00ff88' : '#26344a';
      ctx.strokeRect(250, y - 10, 202, 16);

      ctx.font = 'bold 8.5px monospace';
      ctx.fillStyle = cleared ? char.energyColor : '#5a6b82';
      ctx.fillText(char.name, 256, y + 1);

      ctx.textAlign = 'right';
      ctx.fillStyle = cleared ? '#00ff88' : '#4a5a70';
      ctx.fillText(cleared ? '★ CONCLUÍDO' : 'BLOQUEADO', 446, y + 1);
      ctx.textAlign = 'left';
    });

    // Bottom panel: Achievements Grid (2x3)
    ctx.fillStyle = 'rgba(10, 16, 28, 0.88)';
    ctx.fillRect(20, 168, 440, 74);
    ctx.strokeStyle = '#1f3654';
    ctx.strokeRect(20, 168, 440, 74);

    ctx.font = 'bold 8.5px monospace';
    ctx.fillStyle = '#c300ff';
    ctx.fillText(`CONQUISTAS (${profile.unlockedAchievements.length}/${ACHIEVEMENTS.length})`, 28, 181);

    ACHIEVEMENTS.forEach((ach, idx) => {
      const unlocked = profile.unlockedAchievements.includes(ach.id);
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ax = 28 + col * 216;
      const ay = 196 + row * 16;

      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = unlocked ? '#ffff00' : '#4d5d73';
      ctx.fillText(`${unlocked ? '◆' : '◇'} ${ach.name}`, ax, ay);
    });

    // Footer
    ctx.textAlign = 'center';
    ctx.font = '8.5px monospace';
    ctx.fillStyle = '#55708f';
    ctx.fillText('[ESC / ENTER / TOQUE] VOLTAR AO MENU', w / 2, 258);

    ctx.restore();
  }

  public destroy(): void {
    if (this.keyListener) window.removeEventListener('keydown', this.keyListener);
    if (this.pointerListener) window.removeEventListener('pointerdown', this.pointerListener);
  }
}
