import { Fighter } from '../combat/Fighter';
import { VIRTUAL_WIDTH } from '../core/Coords';

export class HUD {
  private p1GhostHealth: number = 1000;
  private p2GhostHealth: number = 1000;
  private animTick: number = 0;

  public reset(p1MaxHp: number, p2MaxHp: number): void {
    this.p1GhostHealth = p1MaxHp;
    this.p2GhostHealth = p2MaxHp;
  }

  public render(
    ctx: CanvasRenderingContext2D,
    p1: Fighter,
    p2: Fighter,
    matchTimeSeconds: number,
    _roundNumber: number,
    bannerText: string | null,
    isTraining: boolean = false,
    p2LabelSuffix: string = ''
  ): void {
    const width = VIRTUAL_WIDTH;
    this.animTick += 0.05;

    // Smooth ghost health bars catch up to actual health
    this.p1GhostHealth += (p1.health - this.p1GhostHealth) * 0.06;
    this.p2GhostHealth += (p2.health - this.p2GhostHealth) * 0.06;

    ctx.save();

    const portraitSize = 24;
    const barWidth = 154;
    const barHeight = 13;
    const topMargin = 16;

    // Stylized Fighter Portraits in Outer Top Corners (Reference 4 layout)
    this.drawFighterPortrait(ctx, 10, topMargin - 4, portraitSize, p1, false);
    this.drawFighterPortrait(ctx, width - 10 - portraitSize, topMargin - 4, portraitSize, p2, true);

    const p1BarX = 10 + portraitSize + 4;

    // =========================================================================
    // 1. PLAYER 1 LIFEBAR & ENERGY
    // =========================================================================
    const p1HpRatio = Math.max(0, p1.health / p1.stats.maxHealth);
    const p1GhostRatio = Math.max(0, this.p1GhostHealth / p1.stats.maxHealth);
    const p1Danger = p1HpRatio <= 0.25;

    // P1 Health Background Frame (Angled cyber-bracket)
    ctx.fillStyle = '#0a0f1a';
    ctx.strokeStyle = p1Danger ? (Math.sin(this.animTick * 6) > 0 ? '#ff1144' : '#220810') : '#1e2c44';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(p1BarX, topMargin);
    ctx.lineTo(p1BarX + barWidth, topMargin);
    ctx.lineTo(p1BarX + barWidth - 8, topMargin + barHeight);
    ctx.lineTo(p1BarX, topMargin + barHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // P1 Ghost Damage Bar (Amber/Red decay)
    if (p1GhostRatio > p1HpRatio) {
      ctx.fillStyle = '#ffaa00';
      ctx.beginPath();
      ctx.moveTo(p1BarX, topMargin + 1);
      ctx.lineTo(p1BarX + barWidth * p1GhostRatio, topMargin + 1);
      ctx.lineTo(p1BarX + barWidth * p1GhostRatio - 8, topMargin + barHeight - 1);
      ctx.lineTo(p1BarX, topMargin + barHeight - 1);
      ctx.closePath();
      ctx.fill();
    }

    // P1 Actual Health Bar (Electric Cyan or Emergency Crimson)
    ctx.fillStyle = p1Danger ? '#ff2244' : '#00e5ff';
    ctx.shadowColor = p1Danger ? '#ff2244' : '#00e5ff';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(p1BarX, topMargin + 1);
    ctx.lineTo(p1BarX + (barWidth - 4) * p1HpRatio, topMargin + 1);
    ctx.lineTo(p1BarX + (barWidth - 4) * p1HpRatio - 8, topMargin + barHeight - 1);
    ctx.lineTo(p1BarX, topMargin + barHeight - 1);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // P1 Segment Dividers (every 25%)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    for (let s = 1; s < 4; s++) {
      ctx.fillRect(p1BarX + (barWidth / 4) * s, topMargin + 1, 1.5, barHeight - 2);
    }

    // P1 Fighter Name & Title + Digital HP readout
    ctx.font = '900 11px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(p1.stats.name, p1BarX + 2, topMargin - 4);

    // Precise Digital HP readout
    ctx.font = 'bold 8.5px monospace';
    ctx.fillStyle = p1Danger ? '#ff4466' : '#88ccee';
    ctx.fillText(`${Math.max(0, Math.ceil(p1.health))} / ${p1.stats.maxHealth}`, p1BarX + barWidth - 62, topMargin - 4);

    // P1 Round Tech Gems
    for (let r = 0; r < 2; r++) {
      const gemX = p1BarX + 58 + r * 14;
      const gemWon = p1.roundsWon > r;
      ctx.fillStyle = gemWon ? '#00e5ff' : '#101726';
      ctx.strokeStyle = gemWon ? '#ffffff' : '#23324a';
      ctx.lineWidth = 1;
      ctx.shadowColor = gemWon ? '#00e5ff' : 'transparent';
      ctx.shadowBlur = gemWon ? 8 : 0;
      ctx.fillRect(gemX, topMargin - 12, 9, 8);
      ctx.strokeRect(gemX, topMargin - 12, 9, 8);
      ctx.shadowBlur = 0;
    }

    const energyW = barWidth * 0.88;

    // P1 Discreet Guard Gauge (only visible while actively draining/filling > 0)
    if (p1.guardGauge > 0) {
      const gRatio = Math.min(1, p1.guardGauge / 100);
      const gColor = gRatio >= 0.75 ? '#ff2244' : '#ffaa00';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(p1BarX + 2, topMargin + barHeight + 1, energyW, 2.5);
      ctx.fillStyle = gColor;
      ctx.fillRect(p1BarX + 2, topMargin + barHeight + 1, energyW * gRatio, 2.5);
    }

    // P1 Energy Meter (Segmented into 2 cells of 50 energy with pulse at 50 & 100)
    const energyPulse = 0.65 + Math.sin(this.animTick * 5) * 0.35;
    ctx.fillStyle = '#080c14';
    ctx.fillRect(p1BarX + 2, topMargin + barHeight + 4, energyW, 6);
    ctx.strokeStyle = p1.energy >= 100 ? `rgba(255, 221, 0, ${energyPulse})` : '#182436';
    ctx.strokeRect(p1BarX + 2, topMargin + barHeight + 4, energyW, 6);

    const cell1Ratio = Math.min(1.0, p1.energy / 50);
    const cell2Ratio = Math.max(0, (p1.energy - 50) / 50);

    // Cell 1
    if (cell1Ratio > 0) {
      ctx.fillStyle = p1.energy >= 50 ? '#00e5ff' : '#0077cc';
      ctx.fillRect(p1BarX + 2, topMargin + barHeight + 4, (energyW / 2 - 1) * cell1Ratio, 6);
    }
    // Cell 2
    if (cell2Ratio > 0) {
      ctx.fillStyle = p1.energy >= 100 ? '#ffdd00' : '#00e5ff';
      ctx.fillRect(p1BarX + 2 + energyW / 2 + 1, topMargin + barHeight + 4, (energyW / 2 - 1) * cell2Ratio, 6);
    }

    // P1 Burst / Overdrive Badge
    if (p1.energy >= 50) {
      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = p1.energy >= 100 ? '#ffff00' : '#00ffcc';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = p1.energy >= 100 ? 10 : 6;
      ctx.fillText(p1.energy >= 100 ? '⚡ OVERDRIVE [Q] PRONTO!' : '◆ RUPTURA [E] OK', p1BarX + 2, topMargin + barHeight + 18);
      ctx.shadowBlur = 0;
    }

    // =========================================================================
    // 2. PLAYER 2 LIFEBAR & ENERGY (Mirrored)
    // =========================================================================
    const p2X = width - 10 - portraitSize - 4 - barWidth;
    const p2HpRatio = Math.max(0, p2.health / p2.stats.maxHealth);
    const p2GhostRatio = Math.max(0, this.p2GhostHealth / p2.stats.maxHealth);
    const p2Danger = p2HpRatio <= 0.25;

    // P2 Health Background Frame
    ctx.fillStyle = '#0a0f1a';
    ctx.strokeStyle = p2Danger ? (Math.sin(this.animTick * 6) > 0 ? '#ff1144' : '#220810') : '#1e2c44';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(p2X, topMargin);
    ctx.lineTo(p2X + barWidth, topMargin);
    ctx.lineTo(p2X + barWidth, topMargin + barHeight);
    ctx.lineTo(p2X + 8, topMargin + barHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // P2 Ghost Damage Bar (Right aligned)
    if (p2GhostRatio > p2HpRatio) {
      ctx.fillStyle = '#ffaa00';
      ctx.beginPath();
      ctx.moveTo(p2X + barWidth * (1 - p2GhostRatio) + 8, topMargin + 1);
      ctx.lineTo(p2X + barWidth, topMargin + 1);
      ctx.lineTo(p2X + barWidth, topMargin + barHeight - 1);
      ctx.lineTo(p2X + barWidth * (1 - p2GhostRatio), topMargin + barHeight - 1);
      ctx.closePath();
      ctx.fill();
    }

    // P2 Actual Health Bar
    ctx.fillStyle = p2Danger ? '#ff2244' : '#ff0055';
    ctx.shadowColor = p2Danger ? '#ff2244' : '#ff0055';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(p2X + barWidth * (1 - p2HpRatio) + 8, topMargin + 1);
    ctx.lineTo(p2X + barWidth, topMargin + 1);
    ctx.lineTo(p2X + barWidth, topMargin + barHeight - 1);
    ctx.lineTo(p2X + barWidth * (1 - p2HpRatio), topMargin + barHeight - 1);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // P2 Segment Dividers
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    for (let s = 1; s < 4; s++) {
      ctx.fillRect(p2X + (barWidth / 4) * s, topMargin + 1, 1.5, barHeight - 2);
    }

    // P2 Fighter Name (crisp, aligned above P2 bar right edge)
    const p2RightEdge = p2X + barWidth - 2;
    ctx.font = '900 10.5px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(p2.stats.name, p2RightEdge, topMargin - 4);

    // Optional AI Difficulty Badge cleanly positioned below P2 energy bar (when no Overdrive badge)
    if (p2LabelSuffix && p2.energy < 50) {
      ctx.font = 'bold 7px monospace';
      ctx.fillStyle = '#ff6699';
      ctx.textAlign = 'right';
      ctx.fillText(p2LabelSuffix, p2RightEdge, topMargin + barHeight + 18);
    }

    // Precise Digital HP readout
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = p2Danger ? '#ff4466' : '#ff99bb';
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.max(0, Math.ceil(p2.health))} / ${p2.stats.maxHealth}`, p2X, topMargin - 4);

    // P2 Round Tech Gems (positioned in guaranteed clear gap between HP readout and long Boss names)
    for (let r = 0; r < 2; r++) {
      const gemX = p2X + 58 + r * 12;
      const gemWon = p2.roundsWon > r;
      ctx.fillStyle = gemWon ? '#ff0055' : '#101726';
      ctx.strokeStyle = gemWon ? '#ffffff' : '#23324a';
      ctx.lineWidth = 1;
      ctx.shadowColor = gemWon ? '#ff0055' : 'transparent';
      ctx.shadowBlur = gemWon ? 8 : 0;
      ctx.fillRect(gemX, topMargin - 12, 8, 7);
      ctx.strokeRect(gemX, topMargin - 12, 8, 7);
      ctx.shadowBlur = 0;
    }

    // P2 Energy Meter (Right aligned)
    const p2EnergyX = p2X + barWidth - energyW - 2;
    // P2 Discreet Guard Gauge (only visible while actively draining/filling > 0)
    if (p2.guardGauge > 0) {
      const gRatio = Math.min(1, p2.guardGauge / 100);
      const gColor = gRatio >= 0.75 ? '#ff2244' : '#ffaa00';
      const gW = energyW * gRatio;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(p2EnergyX, topMargin + barHeight + 1, energyW, 2.5);
      ctx.fillStyle = gColor;
      ctx.fillRect(p2EnergyX + energyW - gW, topMargin + barHeight + 1, gW, 2.5);
    }

    ctx.fillStyle = '#080c14';
    ctx.fillRect(p2EnergyX, topMargin + barHeight + 4, energyW, 6);
    ctx.strokeStyle = '#182436';
    ctx.strokeRect(p2EnergyX, topMargin + barHeight + 4, energyW, 6);

    const p2Cell1Ratio = Math.min(1.0, p2.energy / 50);
    const p2Cell2Ratio = Math.max(0, (p2.energy - 50) / 50);

    if (p2Cell1Ratio > 0) {
      ctx.fillStyle = p2.energy >= 50 ? '#ff0055' : '#88002a';
      ctx.fillRect(p2EnergyX + energyW / 2 + 1, topMargin + barHeight + 4, (energyW / 2 - 1) * p2Cell1Ratio, 6);
    }
    if (p2Cell2Ratio > 0) {
      ctx.fillStyle = p2.energy >= 100 ? '#ffff00' : '#ff0055';
      ctx.fillRect(p2EnergyX, topMargin + barHeight + 4, (energyW / 2 - 1) * p2Cell2Ratio, 6);
    }

    // P2 Burst / Overdrive Badge
    if (p2.energy >= 50) {
      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = p2.energy >= 100 ? '#ffff00' : '#ff66aa';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = p2.energy >= 100 ? 10 : 6;
      ctx.textAlign = 'right';
      ctx.fillText(p2.energy >= 100 ? '⚡ OVERDRIVE PRONTO!' : '◆ RUPTURA OK', p2RightEdge, topMargin + barHeight + 18);
      ctx.shadowBlur = 0;
    }

    // =========================================================================
    // 3. CENTER DIGITAL CHRONO TIMER (Double-Framed Reference 4 Style)
    // =========================================================================
    const timerBoxW = 46;
    const timerBoxH = 30;
    const timerBoxX = width / 2 - timerBoxW / 2;
    const isCriticalTime = matchTimeSeconds <= 10 && !isTraining;

    ctx.fillStyle = '#050912';
    ctx.fillRect(timerBoxX, 8, timerBoxW, timerBoxH);
    ctx.strokeStyle = isCriticalTime ? (Math.sin(this.animTick * 8) > 0 ? '#ff0055' : '#ffffff') : '#00e5ff';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(timerBoxX, 8, timerBoxW, timerBoxH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(timerBoxX + 2.5, 10.5, timerBoxW - 5, timerBoxH - 5);

    ctx.font = '900 19px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isCriticalTime ? '#ff0055' : '#ffffff';
    ctx.shadowColor = isCriticalTime ? '#ff0055' : '#00e5ff';
    ctx.shadowBlur = isCriticalTime ? 8 : 4;
    ctx.fillText(isTraining ? '∞' : Math.ceil(matchTimeSeconds).toString(), width / 2, 29);
    ctx.shadowBlur = 0;

    // =========================================================================
    // 4. DYNAMIC COMBO COUNTERS WITH STYLE RANKS, MOVE CHAIN & DROPPED FEEDBACK
    // =========================================================================
    if (p1.comboHitsReceived > 1) {
      this.renderComboDisplay(ctx, width - 24, 78, 'right', p1);
    } else if (p1.lastComboSummary) {
      this.renderComboSummary(ctx, width - 24, 78, 'right', p1.lastComboSummary);
    }

    if (p2.comboHitsReceived > 1) {
      this.renderComboDisplay(ctx, 24, 78, 'left', p2);
    } else if (p2.lastComboSummary) {
      this.renderComboSummary(ctx, 24, 78, 'left', p2.lastComboSummary);
    }

    // =========================================================================
    // 5. CINEMATIC BANNERS (ROUND / FIGHT / KO)
    // =========================================================================
    if (bannerText) {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 16, 0.88)';
      ctx.fillRect(0, 104, width, 62);

      // Neon cyber accent stripes with scanning pulse
      const pulse = Math.sin(this.animTick * 6) * 0.3 + 0.7;
      ctx.fillStyle = `rgba(0, 243, 255, ${pulse})`;
      ctx.fillRect(0, 104, width, 2);
      ctx.fillStyle = `rgba(255, 0, 85, ${pulse})`;
      ctx.fillRect(0, 164, width, 2);

      // Subtle scanline texture
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      for (let y = 106; y < 164; y += 4) {
        ctx.fillRect(0, y, width, 1.5);
      }

      ctx.font = '900 28px "Courier New", monospace';
      ctx.textAlign = 'center';
      const isKO = bannerText.includes('K.O.');
      ctx.fillStyle = isKO ? '#ff0044' : '#00ffff';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 18;
      ctx.fillText(bannerText, width / 2, 144);

      // High-tech sub-brackets
      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = isKO ? '#ff99aa' : '#88e5ff';
      ctx.shadowBlur = 4;
      ctx.fillText('◄ // PROTOCOLO DE COMBATE // ►', width / 2, 157);

      ctx.restore();
    }

    ctx.restore();
  }

  private renderComboDisplay(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    align: 'left' | 'right',
    victim: Fighter
  ): void {
    const hits = victim.comboHitsReceived;
    const styleRank = victim.comboRank || 'C';
    const rankColor =
      styleRank === 'NULL//S'
        ? '#ff00ff'
        : styleRank === 'SS'
          ? '#ffff00'
          : styleRank === 'S'
            ? '#00f3ff'
            : styleRank === 'A'
              ? '#00ff88'
              : '#ffaa00';

    ctx.save();
    ctx.textAlign = align;

    // Style Rank Tag
    ctx.font = '900 11px "Courier New", monospace';
    ctx.fillStyle = rankColor;
    ctx.shadowColor = rankColor;
    ctx.shadowBlur = 10;
    ctx.fillText(`RANK ${styleRank}`, x, y - 14);

    // Hit count
    ctx.font = '900 17px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = rankColor;
    ctx.shadowBlur = 8;
    ctx.fillText(`${hits} HITS!`, x, y + 3);

    // Damage & Variety count
    ctx.shadowBlur = 0;
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#aaddff';
    ctx.fillText(`${victim.comboDamageReceived} DANO`, x, y + 15);

    // Combo decay timer bar
    const ratio = Math.max(0, Math.min(1, victim.comboTickTimer / 75));
    const barW = 64;
    const barX = align === 'left' ? x : x - barW;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(barX, y + 20, barW, 3);
    ctx.fillStyle = rankColor;
    ctx.fillRect(barX, y + 20, barW * ratio, 3);

    // Recent Move Route Chain (shows real executed moves!)
    if (victim.comboMoveHistory.length > 0) {
      const chainText = victim.comboMoveHistory.slice(-3).join(' → ');
      ctx.font = 'bold 6.5px monospace';
      ctx.fillStyle = '#88e5ff';
      ctx.fillText(chainText, x, y + 32);
    }

    ctx.restore();
  }

  private renderComboSummary(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    align: 'left' | 'right',
    summary: { hits: number; damage: number; rank: string; interrupted: boolean; displayTicks: number }
  ): void {
    const alpha = Math.min(1, summary.displayTicks / 25);
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    ctx.textAlign = align;
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = summary.interrupted ? '#ff4466' : '#00ff88';
    ctx.fillText(
      summary.interrupted ? 'COMBO INTERROMPIDO' : `SEQUÊNCIA ${summary.rank} FINALIZADA`,
      x,
      y - 6
    );
    ctx.font = 'bold 8.5px monospace';
    ctx.fillStyle = '#ccddee';
    ctx.fillText(`${summary.hits} HITS • ${summary.damage} DANO`, x, y + 6);
    ctx.restore();
  }

  private drawFighterPortrait(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    fighter: Fighter,
    mirror: boolean
  ): void {
    const color = fighter.stats.energyColor;
    ctx.save();
    // Chamfered hex-corner portrait frame
    ctx.fillStyle = '#070c18';
    ctx.beginPath();
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size, y + size - 4);
    ctx.lineTo(x + size - 4, y + size);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Stylized helmet/visor bust inside frame
    ctx.translate(x + size / 2, y + size / 2);
    if (mirror) ctx.scale(-1, 1);

    ctx.fillStyle = fighter.stats.secondaryColor;
    ctx.fillRect(-6, -7, 12, 12);
    ctx.fillStyle = fighter.stats.primaryColor;
    ctx.fillRect(-8, 4, 16, 6);

    // Signature glowing visor
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 6;
    if (fighter.stats.silhouetteType === 'heavy') {
      ctx.fillRect(-2, -3, 8, 2.5);
    } else if (fighter.stats.silhouetteType === 'blaster') {
      ctx.fillRect(0, -4, 6, 4);
    } else {
      ctx.fillRect(-1, -3, 7, 3);
    }
    ctx.restore();
  }
}

export const hud = new HUD();
