export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  shape?: 'spark' | 'ring' | 'smoke' | 'slash' | 'debris' | 'shockwave' | 'lightning' | 'beam' | 'pillar';
  angle?: number;
  length?: number;
  groundY?: number;
}

export interface Afterimage {
  x: number;
  y: number;
  direction: number;
  color: string;
  alpha: number;
  decay: number;
  drawCallback: (ctx: CanvasRenderingContext2D) => void;
}

export interface FloatingText {
  text: string;
  x: number;
  y: number;
  vy: number;
  color: string;
  alpha: number;
  scale: number;
  life: number;
}

export class EffectsManager {
  private particles: Particle[] = [];
  private afterimages: Afterimage[] = [];
  private floatingTexts: FloatingText[] = [];

  // Hit-stop / freeze frame
  public hitstopTicks: number = 0;

  // Cinematic Super-Flash (Ultimate activation freeze)
  public superFlashTicks: number = 0;
  public superFlashFighterName: string = '';
  public superFlashMoveName: string = '';
  public superFlashColor: string = '#00e5ff';
  public superFlashFocusX: number = 360;
  public superFlashFocusY: number = 250;

  // KO Dramatic Slow-Motion
  public slowMoTicks: number = 0;

  // Dynamic Arena Floor Impact Shockwave
  public floorPulseAlpha: number = 0;
  public floorPulseX: number = 360;
  public floorPulseColor: string = '#00e5ff';
  public floorPulseRadius: number = 0;

  // Trauma-based Directional Screen Shake (0.0 to 1.0)
  // formula: offset = trauma^2 * maxTranslation * screenShakeIntensity
  public trauma: number = 0;
  private shakeTime: number = 0;
  private shakeDirX: number = 0;
  private shakeDirY: number = 0;
  public shakeOffsetX: number = 0;
  public shakeOffsetY: number = 0;
  public screenShakeEnabled: boolean = true;
  public screenShakeIntensity: number = 1.0; // 0.0 to 1.0 configurable in Settings

  // Global flash screen tint (e.g. Whiteout on heavy counter or KO)
  public flashAlpha: number = 0;
  public flashColor: string = '#ffffff';

  private readonly MAX_PARTICLES = 250;
  private readonly MAX_AFTERIMAGES = 30;

  public update(): void {
    if (this.superFlashTicks > 0) {
      this.superFlashTicks--;
      this.updateShake(0.4);
      return;
    }

    if (this.slowMoTicks > 0) {
      this.slowMoTicks--;
    }

    if (this.floorPulseAlpha > 0) {
      this.floorPulseRadius += 14;
      this.floorPulseAlpha = Math.max(0, this.floorPulseAlpha - 0.045);
    }

    if (this.hitstopTicks > 0) {
      this.hitstopTicks--;
      // During hitstop, particles and directional shake keep moving for kinetic freeze tension!
      this.updateShake(0.6);
      this.updateParticlesAndTexts();
      return;
    }

    this.updateShake(1.0);
    this.updateParticlesAndTexts();
  }

  private updateParticlesAndTexts(): void {

    // Screen flash decay
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - 0.12);
    }

    // Update Afterimages
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      const ai = this.afterimages[i];
      ai.alpha -= ai.decay;
      if (ai.alpha <= 0) {
        this.afterimages.splice(i, 1);
      }
    }

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.shape === 'smoke' || p.shape === 'debris') {
        p.vy += 0.16; // gravity
        p.vx *= 0.92;
        if (p.groundY !== undefined && p.y >= p.groundY) {
          p.y = p.groundY;
          p.vy = -p.vy * 0.45; // bounce
          p.vx *= 0.7;
        }
      } else if (p.shape === 'spark') {
        p.vy += 0.12; // light gravity for kinetic sparks
        p.vx *= 0.94;
        if (p.groundY !== undefined && p.y >= p.groundY) {
          p.y = p.groundY;
          p.vy = -p.vy * 0.55; // sparks bounce off metal platform!
          p.vx *= 0.85;
        }
      } else {
        p.vx *= 0.94;
        p.vy *= 0.94;
      }

      p.alpha -= p.decay;

      if (p.shape === 'ring' || p.shape === 'shockwave') {
        p.size += 3.0;
      }

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update Floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.vy *= 0.92;
      ft.life--;
      if (ft.life < 15) {
        ft.alpha = ft.life / 15;
      }
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private updateShake(decayMultiplier: number): void {
    const mult = this.screenShakeEnabled ? this.screenShakeIntensity : 0;
    if (this.trauma > 0 && mult > 0) {
      this.shakeTime += 1.4;
      const shakePower = Math.min(1.0, this.trauma * this.trauma) * mult;
      const maxTranslation = 14;

      // Directional kick blended with crisp harmonic oscillation
      const dirImpulseX = this.shakeDirX * maxTranslation * shakePower * 0.65;
      const dirImpulseY = this.shakeDirY * maxTranslation * shakePower * 0.45;
      this.shakeOffsetX = dirImpulseX + Math.sin(this.shakeTime * 2.8) * maxTranslation * shakePower * 0.7;
      this.shakeOffsetY = dirImpulseY + Math.cos(this.shakeTime * 3.5) * maxTranslation * shakePower * 0.55;

      this.trauma = Math.max(0, this.trauma - 0.045 * decayMultiplier);
      this.shakeDirX *= 0.85;
      this.shakeDirY *= 0.85;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
      this.trauma = 0;
      this.shakeDirX = 0;
      this.shakeDirY = 0;
    }
  }

  public triggerScreenShake(intensity: number, dirX: number = 0, dirY: number = 0): void {
    if (!this.screenShakeEnabled || this.screenShakeIntensity <= 0) return;
    const addTrauma = Math.min(1.0, intensity / 12.0);
    this.trauma = Math.min(1.0, Math.max(this.trauma, addTrauma));
    if (dirX !== 0 || dirY !== 0) {
      const mag = Math.hypot(dirX, dirY) || 1;
      this.shakeDirX = dirX / mag;
      this.shakeDirY = dirY / mag;
    }
  }

  public spawnParryFlash(x: number, y: number): void {
    // Signature crisp crystalline parry cross + double shockwave ring!
    this.spawnHitSparks(x, y, '#00ffff', 22, 0);
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 6,
      color: '#ffffff',
      alpha: 1.0,
      decay: 0.07,
      shape: 'ring'
    });
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 14,
      color: '#00ffff',
      alpha: 0.95,
      decay: 0.05,
      shape: 'shockwave'
    });
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 40,
      color: '#ffffff',
      alpha: 1.0,
      decay: 0.12,
      shape: 'slash',
      length: 56
    });
  }

  public spawnBlockImpact(x: number, y: number, isChip: boolean): void {
    const count = isChip ? 10 : 7;
    const color = isChip ? '#66ccff' : '#3377ff';
    for (let i = 0; i < count; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.4;
      const spd = 2.0 + Math.random() * 4.0;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: isChip ? 2.2 : 1.8,
        color,
        alpha: 0.95,
        decay: 0.06,
        shape: 'spark'
      });
    }
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 8,
      color,
      alpha: 0.85,
      decay: 0.08,
      shape: 'ring'
    });
  }

  public spawnArmorAbsorb(x: number, y: number): void {
    this.spawnHitSparks(x, y, '#ffaa00', 18, 0);
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 12,
      color: '#ffaa00',
      alpha: 1.0,
      decay: 0.06,
      shape: 'ring'
    });
  }

  public triggerHitstop(frames: number): void {
    this.hitstopTicks = Math.max(this.hitstopTicks, frames);
  }

  public triggerSuperFlash(
    fighterName: string,
    moveName: string,
    color: string,
    focusX: number,
    focusY: number,
    ticks: number = 34
  ): void {
    this.superFlashTicks = ticks;
    this.superFlashFighterName = fighterName;
    this.superFlashMoveName = moveName;
    this.superFlashColor = color;
    this.superFlashFocusX = focusX;
    this.superFlashFocusY = focusY;
    this.triggerScreenShake(7);
    this.triggerFloorPulse(focusX, color);
  }

  public triggerFloorPulse(x: number, color: string): void {
    this.floorPulseX = x;
    this.floorPulseColor = color;
    this.floorPulseRadius = 15;
    this.floorPulseAlpha = 0.9;
  }

  public triggerSlowMo(ticks: number = 42): void {
    this.slowMoTicks = Math.max(this.slowMoTicks, ticks);
  }

  public spawnBeamBlast(x: number, y: number, dir: number, length: number, color: string): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 22,
      color,
      alpha: 1.0,
      decay: 0.055,
      shape: 'beam',
      angle: dir > 0 ? 0 : Math.PI,
      length
    });
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 9,
      color: '#ffffff',
      alpha: 1.0,
      decay: 0.075,
      shape: 'beam',
      angle: dir > 0 ? 0 : Math.PI,
      length
    });
    this.triggerFloorPulse(x + dir * (length * 0.4), color);
  }

  public spawnGroundSlam(x: number, y: number, color: string): void {
    for (let i = -3; i <= 3; i++) {
      this.particles.push({
        x: x + i * 24,
        y,
        vx: i * 1.4,
        vy: -5.5 - Math.abs(i) * 0.8,
        size: 6,
        color,
        alpha: 0.95,
        decay: 0.04,
        shape: 'pillar',
        length: 34 + (3 - Math.abs(i)) * 12
      });
    }
    this.triggerFloorPulse(x, color);
  }

  public spawnVoidRift(x: number, y: number, color: string): void {
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI + 0.3;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 35,
        y: y + (Math.random() - 0.5) * 30,
        vx: Math.cos(ang) * 2.0,
        vy: Math.sin(ang) * 2.0,
        size: 36,
        color,
        alpha: 1.0,
        decay: 0.06,
        shape: 'slash',
        angle: ang,
        length: 70
      });
    }
    this.triggerFloorPulse(x, color);
  }

  public triggerScreenFlash(color: string = '#ffffff', alpha: number = 0.5): void {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  public spawnHitSparks(x: number, y: number, color: string, count: number = 12, impactDirX: number = 1): void {
    if (this.particles.length > this.MAX_PARTICLES) return;

    // Directional burst sparks spraying away from hit
    for (let i = 0; i < count; i++) {
      const baseAngle = impactDirX > 0 ? 0 : Math.PI;
      const spread = (Math.random() - 0.5) * Math.PI * 0.85;
      const angle = baseAngle + spread;
      const speed = 3.0 + Math.random() * 6.5;

      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (Math.random() * 2),
        size: 2.0 + Math.random() * 2.5,
        color,
        alpha: 1.0,
        decay: 0.045 + Math.random() * 0.04,
        shape: 'spark',
        groundY: 290
      });
    }

    // High energy metallic debris
    for (let i = 0; i < Math.min(4, Math.floor(count / 3)); i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 4,
        y: y + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 5,
        vy: -2 - Math.random() * 3,
        size: 2.5 + Math.random() * 2,
        color: '#ffffff',
        alpha: 1.0,
        decay: 0.04,
        shape: 'debris',
        groundY: 290
      });
    }

    // High energy core flash ring
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 5,
      color: '#ffffff',
      alpha: 0.95,
      decay: 0.09,
      shape: 'ring'
    });

    // Secondary colored shockwave ring
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 8,
      color,
      alpha: 0.7,
      decay: 0.06,
      shape: 'shockwave'
    });
  }

  public spawnSlashArc(x: number, y: number, color: string, dir: number, scale: number = 1.0): void {
    if (this.particles.length > this.MAX_PARTICLES) return;

    this.particles.push({
      x,
      y,
      vx: dir * 1.5,
      vy: 0,
      size: 28 * scale,
      color,
      alpha: 0.95,
      decay: 0.12,
      shape: 'slash',
      angle: dir > 0 ? 0 : Math.PI,
      length: 45 * scale
    });
  }

  public spawnDustCloud(x: number, y: number, dir: number = 0, count: number = 5): void {
    if (this.particles.length > this.MAX_PARTICLES) return;

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y - 2,
        vx: (dir !== 0 ? -dir * (1.5 + Math.random() * 2.0) : (Math.random() - 0.5) * 3),
        vy: -0.5 - Math.random() * 1.8,
        size: 3.5 + Math.random() * 3.5,
        color: '#34455e',
        alpha: 0.7,
        decay: 0.05 + Math.random() * 0.03,
        shape: 'smoke'
      });
    }
  }

  public spawnBurstWave(x: number, y: number, color: string): void {
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const speed = 7.0;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4.0,
        color,
        alpha: 1.0,
        decay: 0.035,
        shape: 'spark'
      });
    }
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 10,
      color: '#ffffff',
      alpha: 1.0,
      decay: 0.04,
      shape: 'ring'
    });
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 16,
      color,
      alpha: 0.8,
      decay: 0.03,
      shape: 'shockwave'
    });
    this.triggerScreenFlash(color, 0.4);
  }

  public spawnWallBounce(x: number, y: number, color: string): void {
    if (this.particles.length > this.MAX_PARTICLES) return;

    // Violent horizontal and vertical electric arc burst
    for (let i = 0; i < 18; i++) {
      const angle = (Math.random() - 0.5) * Math.PI;
      const speed = 4.0 + Math.random() * 6.0;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: (Math.random() - 0.5) * 6,
        size: 2.5 + Math.random() * 2.5,
        color,
        alpha: 1.0,
        decay: 0.045,
        shape: 'spark',
        groundY: 290
      });
    }

    // Forcefield shockwave ring
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 14,
      color: '#ffffff',
      alpha: 1.0,
      decay: 0.05,
      shape: 'shockwave'
    });

    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 20,
      color,
      alpha: 0.85,
      decay: 0.04,
      shape: 'ring'
    });

    this.triggerScreenShake(9.0);
    this.triggerScreenFlash(color, 0.3);
  }

  public spawnElectricDischarge(x: number, y: number, color: string): void {
    if (this.particles.length > this.MAX_PARTICLES) return;
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        size: 2.0,
        color,
        alpha: 1.0,
        decay: 0.08,
        shape: 'spark'
      });
    }
  }

  public addAfterimage(
    x: number,
    y: number,
    direction: number,
    color: string,
    drawCallback: (ctx: CanvasRenderingContext2D) => void
  ): void {
    if (this.afterimages.length >= this.MAX_AFTERIMAGES) return;
    this.afterimages.push({
      x,
      y,
      direction,
      color,
      alpha: 0.6,
      decay: 0.08,
      drawCallback
    });
  }

  public spawnFloatingText(text: string, x: number, y: number, color: string = '#ffffff'): void {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -2.0,
      color,
      alpha: 1.0,
      scale: 1.0,
      life: 48
    });
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // 1. Render Afterimages (ghost silhouettes)
    for (const ai of this.afterimages) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ai.alpha);
      ctx.shadowColor = ai.color;
      ctx.shadowBlur = 8;
      ai.drawCallback(ctx);
      ctx.restore();
    }

    // 2. Render Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);

      if (p.shape === 'ring' || p.shape === 'shockwave') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.shape === 'ring' ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'slash') {
        ctx.strokeStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const startX = p.x - (p.length || 30) / 2;
        const endX = p.x + (p.length || 30) / 2;
        ctx.moveTo(startX, p.y - 10);
        ctx.quadraticCurveTo(p.x, p.y + 10, endX, p.y - 10);
        ctx.stroke();
      } else if (p.shape === 'smoke') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'beam') {
        const dir = p.angle === 0 ? 1 : -1;
        const len = p.length || 220;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 16;
        const bx = dir > 0 ? p.x : p.x - len;
        ctx.fillRect(bx, p.y - p.size / 2, len, p.size * p.alpha);
      } else if (p.shape === 'pillar') {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        const h = (p.length || 40) * p.alpha;
        ctx.fillRect(p.x - p.size / 2, p.y - h, p.size, h);
      } else if (p.shape === 'debris') {
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.vx * 0.8);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      } else {
        // Crisp spark pixel
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
      }
      ctx.restore();
    }

    // 3. Render Floating combat texts
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.font = '900 13px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 5;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 4. Global screen impact flash
    if (this.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      // Large rect covering viewport
      ctx.fillRect(-200, -200, 1200, 800);
      ctx.restore();
    }
  }

  public clear(): void {
    this.particles = [];
    this.afterimages = [];
    this.floatingTexts = [];
    this.hitstopTicks = 0;
    this.superFlashTicks = 0;
    this.slowMoTicks = 0;
    this.floorPulseAlpha = 0;
    this.trauma = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    this.flashAlpha = 0;
  }
}

export const effectsManager = new EffectsManager();
