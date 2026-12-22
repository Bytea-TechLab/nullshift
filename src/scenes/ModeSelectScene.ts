import { Scene } from './Scene';
import { soundSystem } from '../core/SoundSystem';
import { getVirtualCanvasCoords, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';
import { AIDifficulty, AI_DIFFICULTY_LABELS } from '../ai/CPUFighterAI';

export type GameMode = 'arcade' | 'cpu' | 'versus' | 'training' | 'profile' | 'settings' | 'credits';

export class ModeSelectScene implements Scene {
  private selectedIndex: number = 0;
  private difficulties: AIDifficulty[] = ['easy', 'normal', 'hard'];
  private diffIndex: number = 1; // default: VETERANO

  private options: { id: GameMode; label: string; desc: string }[] = [
    {
      id: 'arcade',
      label: 'MODO ARCADE (4 ESTÁGIOS + CHEFE)',
      desc: 'Enfrente 3 rivais e o chefe final NULL//OMEGA para desbloquear finais.'
    },
    {
      id: 'cpu',
      label: 'COMBATE RÁPIDO VS IA',
      desc: 'Luta única contra IA tática. Use [A/D] ou [←/→] para dificuldade.'
    },
    {
      id: 'versus',
      label: 'VERSUS LOCAL (1v1)',
      desc: 'Dois jogadores no mesmo dispositivo. Melhor de 3 rodadas.'
    },
    {
      id: 'training',
      label: 'MODO DE TREINO',
      desc: 'Pratique combos, hitboxes, Overdrive e IA interativa.'
    },
    {
      id: 'profile',
      label: 'PERFIL, CONQUISTAS & FINAIS',
      desc: 'Veja estatísticas de combate, finais desbloqueados e troféus.'
    },
    {
      id: 'settings',
      label: 'CONFIGURAÇÕES',
      desc: 'Volumes separados, tremor de câmera e remapeamento de teclas.'
    },
    {
      id: 'credits',
      label: 'CRÉDITOS & LICENÇA',
      desc: 'Autoria (Mateus Mendes / Bytea TechLab), licença MIT e agradecimentos.'
    }
  ];

  private onSelectMode: (mode: GameMode, cpuDifficulty?: AIDifficulty) => void;
  private keyHandler?: (e: KeyboardEvent) => void;
  private pointerHandler?: (e: MouseEvent | PointerEvent) => void;

  constructor(onSelectMode: (mode: GameMode, cpuDifficulty?: AIDifficulty) => void) {
    this.onSelectMode = onSelectMode;
  }

  public init(): void {
    soundSystem.setMusicTheme('menu');
    soundSystem.setMusicIntensity(0);

    this.keyHandler = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.selectedIndex = (this.selectedIndex - 1 + this.options.length) % this.options.length;
        soundSystem.playSfx('menu_select');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.selectedIndex = (this.selectedIndex + 1) % this.options.length;
        soundSystem.playSfx('menu_select');
      } else if (this.options[this.selectedIndex].id === 'cpu' && (e.code === 'ArrowLeft' || e.code === 'KeyA')) {
        this.diffIndex = (this.diffIndex - 1 + this.difficulties.length) % this.difficulties.length;
        soundSystem.playSfx('menu_select');
      } else if (this.options[this.selectedIndex].id === 'cpu' && (e.code === 'ArrowRight' || e.code === 'KeyD')) {
        this.diffIndex = (this.diffIndex + 1) % this.difficulties.length;
        soundSystem.playSfx('menu_select');
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyF') {
        soundSystem.playSfx('sword_light');
        const chosen = this.options[this.selectedIndex].id;
        this.onSelectMode(chosen, chosen === 'cpu' ? this.difficulties[this.diffIndex] : undefined);
      }
    };

    this.pointerHandler = (e: MouseEvent | PointerEvent) => {
      const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
      if (!canvas) return;
      const coords = getVirtualCanvasCoords(canvas, e.clientX, e.clientY);
      const clickX = coords.x;
      const clickY = coords.y;

      const cardW = 360;
      const cardX = 240 - cardW / 2;

      for (let i = 0; i < this.options.length; i++) {
        const cardY = 40 + i * 29;
        if (clickX >= cardX && clickX <= cardX + cardW && clickY >= cardY && clickY <= cardY + 25) {
          if (this.options[i].id === 'cpu' && clickX >= cardX + cardW - 110) {
            this.selectedIndex = i;
            this.diffIndex = (this.diffIndex + 1) % this.difficulties.length;
            soundSystem.playSfx('menu_select');
            return;
          }
          this.selectedIndex = i;
          soundSystem.playSfx('sword_light');
          const chosen = this.options[i].id;
          this.onSelectMode(chosen, chosen === 'cpu' ? this.difficulties[this.diffIndex] : undefined);
          return;
        }
      }
    };

    window.addEventListener('keydown', this.keyHandler);
    window.addEventListener('pointerdown', this.pointerHandler);
  }

  public updateTick(): void {}

  public render(ctx: CanvasRenderingContext2D): void {
    const width = VIRTUAL_WIDTH;
    const height = VIRTUAL_HEIGHT;

    ctx.save();
    ctx.fillStyle = '#050711';
    ctx.fillRect(0, 0, width, height);

    // Header
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 8;
    ctx.fillText('SELEÇÃO DE MODO // NULL//SHIFT v4.0', width / 2, 26);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#172338';
    ctx.fillRect(width / 2 - 110, 33, 220, 1.5);

    // Options Cards (7 compact commercial-grade cards)
    const cardW = 360;
    const cardH = 25;
    const cardX = width / 2 - cardW / 2;

    for (let i = 0; i < this.options.length; i++) {
      const opt = this.options[i];
      const isSelected = i === this.selectedIndex;
      const cardY = 40 + i * 29;
      const isArcade = opt.id === 'arcade';

      ctx.fillStyle = isSelected
        ? (isArcade ? 'rgba(255, 0, 85, 0.18)' : 'rgba(0, 229, 255, 0.16)')
        : 'rgba(10, 16, 26, 0.75)';
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.strokeStyle = isSelected ? (isArcade ? '#ff0055' : '#00f3ff') : '#1f2e46';
      ctx.lineWidth = isSelected ? 1.8 : 1;
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      if (isSelected) {
        ctx.fillStyle = isArcade ? '#ff0055' : '#00f3ff';
        ctx.fillRect(cardX + 4, cardY + 5, 3.5, cardH - 10);
      }

      ctx.textAlign = 'left';
      ctx.font = 'bold 9.5px "Courier New", monospace';
      ctx.fillStyle = isSelected ? '#ffffff' : '#8da0b5';
      ctx.fillText(opt.label, cardX + 14, cardY + 11);

      ctx.font = '7.2px sans-serif';
      ctx.fillStyle = isSelected ? '#b4d8f5' : '#586a7e';
      ctx.fillText(opt.desc, cardX + 14, cardY + 21);

      // AI Difficulty Pill on Quick VS CPU card
      if (opt.id === 'cpu') {
        const diff = this.difficulties[this.diffIndex];
        const diffColor = diff === 'hard' ? '#ff0055' : (diff === 'normal' ? '#ffaa00' : '#00ff88');
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(cardX + cardW - 102, cardY + 5, 96, 15);
        ctx.strokeStyle = diffColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(cardX + cardW - 102, cardY + 5, 96, 15);

        ctx.textAlign = 'center';
        ctx.font = 'bold 7.5px monospace';
        ctx.fillStyle = diffColor;
        ctx.fillText(`◄ ${AI_DIFFICULTY_LABELS[diff]} ►`, cardX + cardW - 54, cardY + 15);
      }
    }

    // Footer instruction
    ctx.textAlign = 'center';
    ctx.font = '8px "Courier New", monospace';
    ctx.fillStyle = '#4c627a';
    ctx.fillText('[W/S] NAVEGAR  |  [A/D] DIFICULDADE IA  |  [ENTER / TOQUE] CONFIRMAR', width / 2, 256);

    ctx.restore();
  }

  public destroy(): void {
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    if (this.pointerHandler) window.removeEventListener('pointerdown', this.pointerHandler);
  }
}
