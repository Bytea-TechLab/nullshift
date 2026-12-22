// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
import { Fighter } from '../combat/Fighter';
import { ArenaDefinition } from '../arenas/neon09';
import { SpriteGenerator } from './SpriteGenerator';
import { effectsManager } from './EffectsManager';
import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';

export class Renderer {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;

  public showDebugHitboxes: boolean = false;
  private cameraX: number = 360;
  private cameraY: number = 210;
  private cameraZoom: number = 1.0;
  private ringRotation: number = 0;
  private ambientTime: number = 0;

  // Starfield data cache
  private stars: Array<{ x: number; y: number; size: number; alpha: number; color: string }> = [];
  // Background orbital traffic shuttles
  private orbitalShips: Array<{ x: number; y: number; speed: number; size: number; color: string }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not supported');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = true;

    // Pre-generate stable twinkling starfield
    for (let i = 0; i < 70; i++) {
      this.stars.push({
        x: (i * 137.5) % 900,
        y: (i * 47.3) % 270,
        size: (i % 5 === 0) ? 2 : 1,
        alpha: 0.3 + (i % 7) * 0.1,
        color: i % 3 === 0 ? '#00e5ff' : (i % 4 === 0 ? '#ffddaa' : '#ffffff')
      });
    }

    // Distant orbital traffic ships
    for (let s = 0; s < 4; s++) {
      this.orbitalShips.push({
        x: s * 220 + 40,
        y: 40 + (s * 25) % 80,
        speed: 0.25 + (s % 3) * 0.18,
        size: 3 + (s % 2) * 2,
        color: s % 2 === 0 ? '#00e5ff' : '#ffaa00'
      });
    }
  }

  public render(f1: Fighter, f2: Fighter, arena: ArenaDefinition): void {
    const ctx = this.ctx;
    const width = VIRTUAL_WIDTH;
    const height = VIRTUAL_HEIGHT;
    this.ambientTime += 0.02;

    // Dynamic Camera Framing
    const midX = (f1.x + f2.x) / 2;
    const fighterDist = Math.abs(f1.x - f2.x);

    // Dynamic zoom: close combat zooms in up to 1.28x for brutal impact, maximum separation stays sharp at 1.02x
    let targetZoom = Math.min(1.28, Math.max(1.02, 520 / Math.max(240, fighterDist)));

    // Super-Flash Dramatic Camera Zoom & Focus
    let targetCamX = Math.min(arena.maxX - 150, Math.max(arena.minX + 150, midX));
    const highestY = Math.min(f1.y, f2.y);
    const airOffset = Math.min(0, (highestY - arena.groundY) * 0.55);
    let targetCamY = arena.groundY - 72 + airOffset;
    if (highestY < arena.groundY - 40) {
      targetZoom = Math.min(targetZoom, 1.12);
    }

    if (effectsManager.superFlashTicks > 0) {
      targetZoom = 1.48;
      targetCamX = Math.min(arena.maxX - 100, Math.max(arena.minX + 100, effectsManager.superFlashFocusX));
      targetCamY = effectsManager.superFlashFocusY - 35;
    } else if (effectsManager.slowMoTicks > 0) {
      targetZoom = Math.min(1.38, targetZoom + 0.14);
    } else if (effectsManager.hitstopTicks > 8) {
      targetZoom += 0.06;
    }

    this.cameraZoom += (targetZoom - this.cameraZoom) * (effectsManager.superFlashTicks > 0 ? 0.22 : 0.1);
    this.cameraX += (targetCamX - this.cameraX) * (effectsManager.superFlashTicks > 0 ? 0.22 : 0.12);
    this.cameraY += (targetCamY - this.cameraY) * 0.1;

    // Screen shake offsets from effects manager
    const shakeX = effectsManager.shakeOffsetX;
    const shakeY = effectsManager.shakeOffsetY;

    // 1. Clear background & Deep Sky Gradient
    ctx.save();
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, arena.skyTop || '#02040a');
    skyGrad.addColorStop(1, arena.skyBottom || '#081226');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Camera Transform Pass
    ctx.translate(width / 2 + shakeX, height / 2 + shakeY);
    ctx.scale(this.cameraZoom, this.cameraZoom);
    ctx.translate(-this.cameraX, -this.cameraY);

    // 3. Draw Rich Parallax Background (Theme-aware: Orbital / Reactor / Citadel)
    this.drawArenaParallax(ctx, arena, this.cameraX);

    // 4. Draw Floor Platform Base & Grid
    this.drawPlatform(ctx, arena, f1, f2);

    // 5. Draw 2.5D Mirror Floor Reflection Pass
    this.drawFloorReflections(ctx, f1, f2, arena);

    // 5.5. Super-Flash Darkening Backdrop behind fighters
    if (effectsManager.superFlashTicks > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 4, 12, 0.72)';
      ctx.fillRect(arena.minX - 200, -150, arena.width + 400, arena.height + 300);
      ctx.restore();
    }

    // 6. Draw Main Fighters
    SpriteGenerator.drawFighter(ctx, f1);
    SpriteGenerator.drawFighter(ctx, f2);

    // 7. Draw Visual Effects / Hit Sparks / Slash Crescents / Floating Text
    effectsManager.render(ctx);

    // 8. Draw Interactive Forcefield Gate Barriers (Foreground)
    this.drawBoundaryGates(ctx, arena, f1, f2);

    // 9. Draw Debug Tools if toggled
    if (this.showDebugHitboxes) {
      this.drawDebugGroundLine(ctx, arena);
      this.drawDebugBoxes(ctx, f1);
      this.drawDebugBoxes(ctx, f2);
    }

    ctx.restore();

    // 10. Post-process Super-Flash Speedlines & Cut-in Banner
    if (effectsManager.superFlashTicks > 0) {
      this.drawSuperFlashOverlay(ctx, width, height);
    }

    // 11. Post-process Screen Vignette (Edge shadow)
    this.drawScreenVignette(ctx, width, height);
  }

  private drawArenaParallax(ctx: CanvasRenderingContext2D, arena: ArenaDefinition, camX: number): void {
    this.ringRotation += 0.0018;

    if (arena.theme === 'reactor') {
      this.drawReactorParallax(ctx, arena, camX);
      return;
    }
    if (arena.theme === 'citadel') {
      this.drawCitadelParallax(ctx, arena, camX);
      return;
    }
    if (arena.theme === 'singularity') {
      this.drawSingularityParallax(ctx, arena, camX);
      return;
    }

    // Layer 1: Twinkling Deep Space Starfield
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const sx = ((s.x - camX * 0.04) % 850 + 850) % 850 - 50;
      const flicker = Math.sin(this.ambientTime * 2.0 + i) * 0.25;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0.1, Math.min(1.0, s.alpha + flicker));
      ctx.fillRect(sx, s.y - 40, s.size, s.size);
    }
    ctx.globalAlpha = 1.0;

    // Layer 1.5: Distant Orbital Transit Shuttles
    for (const ship of this.orbitalShips) {
      ship.x += ship.speed;
      if (ship.x > arena.width + 120) ship.x = -80;
      const shipScreenX = ship.x - camX * 0.06;
      ctx.save();
      ctx.fillStyle = ship.color;
      ctx.shadowColor = ship.color;
      ctx.shadowBlur = 4;
      ctx.fillRect(shipScreenX, ship.y, ship.size, 2);
      // Engine exhaust trail
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillRect(shipScreenX - 5, ship.y + 0.5, 4, 1);
      ctx.restore();
    }

    // Layer 2: Glowing Deep Cosmic Nebula Gas
    const nebX = 360 - camX * 0.08;
    const nebGrad = ctx.createRadialGradient(nebX, 70, 15, nebX, 70, 180);
    nebGrad.addColorStop(0, 'rgba(120, 25, 180, 0.28)');
    nebGrad.addColorStop(0.45, 'rgba(0, 90, 210, 0.16)');
    nebGrad.addColorStop(0.8, 'rgba(0, 220, 255, 0.05)');
    nebGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = nebGrad;
    ctx.fillRect(-100, -80, arena.width + 200, arena.height);

    // Layer 3: Curved Orbital Planet Horizon below station
    ctx.save();
    const planetY = 310;
    const planetRadius = 750;
    const planetCenterX = 360 - camX * 0.12;

    // Planet Atmospheric Rim Glow
    ctx.beginPath();
    ctx.arc(planetCenterX, planetY + planetRadius - 160, planetRadius, Math.PI * 1.15, Math.PI * 1.85);
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
    ctx.stroke();

    // Planet Body Dark Silhouette
    ctx.beginPath();
    ctx.arc(planetCenterX, planetY + planetRadius - 160, planetRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#050a14';
    ctx.fill();

    // Planet surface city light clusters
    ctx.fillStyle = '#00f3ff';
    ctx.globalAlpha = 0.35;
    for (let c = 0; c < 15; c++) {
      const cx = planetCenterX - 200 + c * 28 + Math.sin(c) * 10;
      const cy = 200 + (c % 4) * 8;
      ctx.fillRect(cx, cy, 3, 2);
      ctx.fillRect(cx + 6, cy + 3, 2, 2);
    }
    ctx.restore();

    // Layer 4: Massive Orbital Megastructure Ring
    ctx.save();
    ctx.translate(360 - camX * 0.2, 85);
    ctx.rotate(this.ringRotation);

    // Outer primary structural truss
    ctx.strokeStyle = '#0e2238';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 175, 0, Math.PI * 2);
    ctx.stroke();

    // Inner structural rail
    ctx.strokeStyle = '#14314f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 166, 0, Math.PI * 2);
    ctx.stroke();

    // Solar Energy Array Nodes & Clearance Beacon LEDs
    for (let j = 0; j < 12; j++) {
      const angle = (j / 12) * Math.PI * 2;
      const nx = Math.cos(angle) * 175;
      const ny = Math.sin(angle) * 175;

      // Solar Panel
      ctx.fillStyle = '#00aacc';
      ctx.fillRect(nx - 5, ny - 5, 10, 10);

      // Blinking red beacon light
      const blink = Math.sin(this.ambientTime * 4 + j) > 0.4;
      ctx.fillStyle = blink ? '#ff2244' : '#550011';
      ctx.fillRect(nx - 2, ny - 2, 4, 4);
    }
    ctx.restore();

    // Layer 5: Industrial Station Towers & Background Architecture
    ctx.fillStyle = '#0a101b';
    const bgOffset = -camX * 0.38;
    for (let k = 0; k < 7; k++) {
      const pillarX = 20 + k * 135 + bgOffset;
      const pillarW = 28;
      const pillarH = arena.groundY - 110;

      // Main structural column
      ctx.fillRect(pillarX, 110, pillarW, pillarH);

      // Tech vertical conduits with animated electricity pulse
      const conduitPulse = Math.sin(this.ambientTime * 3 + k) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(0, 229, 255, ${0.3 + conduitPulse * 0.5})`;
      ctx.fillRect(pillarX + 4, 125, 2, pillarH - 30);
      ctx.fillRect(pillarX + pillarW - 6, 125, 2, pillarH - 30);

      // Cyberpunk Windows / Terminals
      ctx.fillStyle = '#00f3ff';
      ctx.globalAlpha = 0.65;
      ctx.fillRect(pillarX + 9, 150, 4, 16);
      ctx.fillRect(pillarX + 15, 150, 4, 16);
      ctx.fillRect(pillarX + 9, 180, 4, 16);
      ctx.fillRect(pillarX + 15, 180, 4, 16);
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = '#0a101b';
    }

    // Holographic Billboard Sign in background
    ctx.save();
    const holoX = 360 + bgOffset * 0.7;
    ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
    ctx.fillRect(holoX - 55, 95, 110, 24);
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(holoX - 55, 95, 110, 24);

    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 6;
    ctx.fillText('NULL//ORBITAL 09', holoX, 110);
    ctx.restore();
  }

  private drawPlatform(ctx: CanvasRenderingContext2D, arena: ArenaDefinition, _f1: Fighter, _f2: Fighter): void {
    const gy = arena.groundY;
    const platX = arena.minX - 25;
    const platW = (arena.maxX - arena.minX) + 50;

    // Platform Lower Superstructure Sub-beam
    ctx.fillStyle = '#060911';
    ctx.fillRect(platX, gy, platW, 85);

    // Support Trusses under the floor
    ctx.strokeStyle = '#0d1829';
    ctx.lineWidth = 3;
    for (let x = platX + 30; x < platX + platW - 20; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, gy + 4);
      ctx.lineTo(x + 30, gy + 55);
      ctx.lineTo(x + 60, gy + 4);
      ctx.stroke();
    }

    // Platform Surface Deck Plating
    ctx.fillStyle = '#0c1322';
    ctx.fillRect(platX, gy, platW, 14);

    // Grid seams on combat deck
    ctx.strokeStyle = '#162238';
    ctx.lineWidth = 1;
    for (let x = arena.minX; x <= arena.maxX; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x, gy + 14);
      ctx.stroke();
    }

    // Primary Neon Deck Trim (Upper rim with glowing edge)
    ctx.fillStyle = arena.accentColor;
    ctx.shadowColor = arena.accentColor;
    ctx.shadowBlur = 10;
    ctx.fillRect(platX, gy, platW, 3);
    ctx.shadowBlur = 0;

    // Chevrons / Hazard safety markings
    ctx.fillStyle = '#ffaa00';
    for (let x = arena.minX + 8; x < arena.maxX - 8; x += 44) {
      ctx.fillRect(x, gy + 4, 16, 2.5);
    }

    // Center Stage Quantum Ring Node
    const stageMidX = (arena.minX + arena.maxX) / 2;
    ctx.strokeStyle = `${arena.accentColor}66`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(stageMidX, gy + 7, 60, 4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Dynamic Impact Shockwave Pulse across deck floor!
    if (effectsManager.floorPulseAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = effectsManager.floorPulseAlpha;
      ctx.strokeStyle = effectsManager.floorPulseColor;
      ctx.shadowColor = effectsManager.floorPulseColor;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(
        effectsManager.floorPulseX,
        gy + 3,
        effectsManager.floorPulseRadius,
        5,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawReactorParallax(ctx: CanvasRenderingContext2D, arena: ArenaDefinition, camX: number): void {
    // Subterranean Quantum Reactor Core Glow
    const coreX = 360 - camX * 0.14;
    const pulse = 0.8 + Math.sin(this.ambientTime * 3.2) * 0.2;
    const coreGrad = ctx.createRadialGradient(coreX, 150, 20, coreX, 150, 240);
    coreGrad.addColorStop(0, `rgba(255, 170, 0, ${0.42 * pulse})`);
    coreGrad.addColorStop(0.45, `rgba(255, 45, 20, ${0.22 * pulse})`);
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(-100, -80, arena.width + 200, arena.height + 60);

    // Colossal Rotating Reactor Turbine Rings
    ctx.save();
    ctx.translate(coreX, 145);
    ctx.rotate(this.ringRotation * 1.8);
    ctx.strokeStyle = '#3d1e0d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 140, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 55, Math.sin(a) * 55);
      ctx.lineTo(Math.cos(a) * 140, Math.sin(a) * 140);
      ctx.stroke();
    }
    ctx.restore();

    // Central Plasma Containment Column
    ctx.save();
    ctx.fillStyle = `rgba(255, 180, 40, ${0.3 + pulse * 0.25})`;
    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 18;
    ctx.fillRect(coreX - 18, 0, 36, arena.groundY);
    ctx.fillStyle = '#fff5cc';
    ctx.fillRect(coreX - 5, 0, 10, arena.groundY);
    ctx.restore();

    // Heavy Industrial Conduit Pillars
    const bgOffset = -camX * 0.36;
    for (let k = 0; k < 6; k++) {
      const px = 40 + k * 145 + bgOffset;
      ctx.fillStyle = '#140b0c';
      ctx.fillRect(px, 60, 32, arena.groundY - 60);
      ctx.fillStyle = '#ff4400';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(px + 13, 80, 6, arena.groundY - 95);
      ctx.globalAlpha = 1.0;
    }

    // Rising Heat Embers
    for (let i = 0; i < 36; i++) {
      const ex = ((i * 73 + Math.sin(this.ambientTime + i) * 20) % arena.width);
      const ey = arena.groundY - (((this.ambientTime * 45 + i * 29) % 240));
      ctx.fillStyle = i % 2 === 0 ? '#ffaa00' : '#ff4422';
      ctx.globalAlpha = 0.65;
      ctx.fillRect(ex, ey, 2, 2);
    }
    ctx.globalAlpha = 1.0;
  }

  private drawCitadelParallax(ctx: CanvasRenderingContext2D, arena: ArenaDefinition, camX: number): void {
    // Occasional Distant Lightning Flash
    const lightning = Math.sin(this.ambientTime * 0.9) > 0.985;
    if (lightning) {
      ctx.fillStyle = 'rgba(195, 120, 255, 0.16)';
      ctx.fillRect(-100, -80, arena.width + 200, arena.height + 60);
    }

    // Neon Storm Horizon Glow
    const glowX = 360 - camX * 0.1;
    const grad = ctx.createRadialGradient(glowX, 180, 20, glowX, 180, 280);
    grad.addColorStop(0, 'rgba(195, 0, 255, 0.28)');
    grad.addColorStop(0.5, 'rgba(0, 255, 136, 0.10)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-100, -80, arena.width + 200, arena.height + 60);

    // Distant Cyberpunk Spire Skyline
    const bgOffset = -camX * 0.28;
    for (let i = 0; i < 11; i++) {
      const sx = -20 + i * 82 + bgOffset;
      const sh = 110 + ((i * 47) % 130);
      const sw = 36 + (i % 3) * 12;
      ctx.fillStyle = '#0c081a';
      ctx.fillRect(sx, arena.groundY - sh, sw, sh);

      // Spire antenna & neon window strip
      ctx.fillStyle = i % 2 === 0 ? '#c300ff' : '#00ff88';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(sx + sw / 2 - 1, arena.groundY - sh - 24, 2, 24);
      for (let wy = arena.groundY - sh + 12; wy < arena.groundY - 18; wy += 14) {
        ctx.fillRect(sx + 6, wy, sw - 12, 2);
      }
      ctx.globalAlpha = 1.0;
    }

    // Slanted Neon Rain Streaks
    ctx.strokeStyle = 'rgba(195, 140, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let r = 0; r < 45; r++) {
      const rx = ((r * 37 + this.ambientTime * 180) % (arena.width + 100)) - 50;
      const ry = ((r * 53 + this.ambientTime * 520) % arena.groundY);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
    }
    ctx.stroke();
  }

  private drawSingularityParallax(ctx: CanvasRenderingContext2D, arena: ArenaDefinition, camX: number): void {
    const cx = 360 - camX * 0.14;
    const cy = 128;
    const pulse = 0.85 + Math.sin(this.ambientTime * 3.5) * 0.15;

    // Crimson-Violet Accretion Halo
    const halo = ctx.createRadialGradient(cx, cy, 24, cx, cy, 220);
    halo.addColorStop(0, 'rgba(0, 0, 0, 1)');
    halo.addColorStop(0.22, `rgba(255, 0, 85, ${0.65 * pulse})`);
    halo.addColorStop(0.5, `rgba(180, 0, 255, ${0.28 * pulse})`);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-100, -80, arena.width + 200, arena.height + 60);

    // Event Horizon Core + Tilted Accretion Disk
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#ff0055';
    ctx.shadowColor = '#ff0055';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 115, 22, -0.18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#b400ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 145, 32, 0.14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#030106';
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff3377';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Floating Fractured Monolith Shards
    const bgOffset = -camX * 0.34;
    for (let i = 0; i < 8; i++) {
      const mx = 30 + i * 105 + bgOffset;
      const hover = Math.sin(this.ambientTime * 2.1 + i * 1.3) * 9;
      const my = 155 + (i % 3) * 26 + hover;
      const mw = 18 + (i % 3) * 8;
      const mh = 42 + (i % 2) * 24;

      ctx.fillStyle = '#120517';
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = i % 2 === 0 ? '#ff0055' : '#b400ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(mx, my, mw, mh);
    }

    // Drifting Crimson Reality Glitch Sparks
    for (let g = 0; g < 26; g++) {
      const gx = ((g * 83 + this.ambientTime * 42) % arena.width);
      const gy = ((g * 47 + Math.sin(this.ambientTime * 2 + g) * 25) % arena.groundY);
      ctx.fillStyle = g % 2 === 0 ? '#ff0055' : '#ffffff';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(gx, gy, g % 4 === 0 ? 8 : 2, 1.5);
    }
    ctx.globalAlpha = 1.0;
  }

  private drawSuperFlashOverlay(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();
    const color = effectsManager.superFlashColor;

    // Radiant speedlines from center
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    const cx = w / 2;
    const cy = h / 2;
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + this.ambientTime * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 55, cy + Math.sin(ang) * 55);
      ctx.lineTo(cx + Math.cos(ang) * 280, cy + Math.sin(ang) * 280);
      ctx.stroke();
    }

    // Cinematic Letterbox Bars
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#02040a';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 24, w, 24);

    // Diagonal Cut-In Slash Banner
    ctx.fillStyle = 'rgba(4, 8, 18, 0.88)';
    ctx.fillRect(0, h - 68, w, 40);
    ctx.fillStyle = color;
    ctx.fillRect(0, h - 68, w, 2.5);
    ctx.fillRect(0, h - 29, w, 2.5);

    ctx.textAlign = 'center';
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`OVERDRIVE // ${effectsManager.superFlashFighterName}`, w / 2, h - 54);

    ctx.font = '900 18px "Courier New", monospace';
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillText(effectsManager.superFlashMoveName, w / 2, h - 36);
    ctx.restore();
  }

  /**
   * 2.5D Mirror Floor Reflection: Renders fighters mirrored vertically beneath the floor,
   * then coats with a reflective translucent tint to create a sleek glossy metal deck!
   */
  private drawFloorReflections(ctx: CanvasRenderingContext2D, f1: Fighter, f2: Fighter, arena: ArenaDefinition): void {
    ctx.save();
    // Clip reflections to the platform region below the ground line
    ctx.beginPath();
    ctx.rect(arena.minX - 30, arena.groundY, (arena.maxX - arena.minX) + 60, 65);
    ctx.clip();

    // Shift to ground level
    ctx.translate(0, arena.groundY * 2);
    ctx.scale(1, -1);

    // Draw inverted fighter silhouettes
    SpriteGenerator.drawFighter(ctx, f1, true);
    SpriteGenerator.drawFighter(ctx, f2, true);

    ctx.restore();

    // Semi-transparent metallic glaze over reflection
    ctx.save();
    ctx.fillStyle = 'rgba(8, 14, 26, 0.72)';
    ctx.fillRect(arena.minX - 25, arena.groundY, (arena.maxX - arena.minX) + 50, 70);
    ctx.restore();
  }

  private drawBoundaryGates(ctx: CanvasRenderingContext2D, arena: ArenaDefinition, f1: Fighter, f2: Fighter): void {
    const gy = arena.groundY;

    // Check if either fighter is near the left or right wall
    const nearLeft = Math.min(f1.x, f2.x) < arena.minX + 55;
    const nearRight = Math.max(f1.x, f2.x) > arena.maxX - 55;

    // Left Forcefield Pylon
    this.drawPylon(ctx, arena.minX - 14, gy, nearLeft);

    // Right Forcefield Pylon
    this.drawPylon(ctx, arena.maxX + 4, gy, nearRight);
  }

  private drawPylon(ctx: CanvasRenderingContext2D, x: number, gy: number, isReactive: boolean): void {
    ctx.save();

    // Solid containment pylon frame
    ctx.fillStyle = '#0a101b';
    ctx.fillRect(x, gy - 180, 10, 180);

    // Glowing laser beam emitter
    const laserColor = isReactive ? '#ff0055' : '#00e5ff';
    const laserAlpha = isReactive ? 0.75 + Math.sin(this.ambientTime * 12) * 0.2 : 0.35;

    ctx.fillStyle = laserColor;
    ctx.shadowColor = laserColor;
    ctx.shadowBlur = isReactive ? 14 : 6;
    ctx.globalAlpha = laserAlpha;

    // Vertical barrier lines
    ctx.fillRect(x + 3, gy - 180, 4, 180);

    if (isReactive) {
      // Crackling horizontal laser bars with dynamic lightning jitter
      for (let y = gy - 170; y < gy; y += 22) {
        const jitter = (Math.random() - 0.5) * 3;
        ctx.fillRect(x - 8, y + jitter, 26, 2.5);
      }
      // Pulsing energy node core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, gy - 90 + Math.sin(this.ambientTime * 8) * 40, 6, 6);
    }

    ctx.restore();
  }

  private drawDebugGroundLine(ctx: CanvasRenderingContext2D, arena: ArenaDefinition): void {
    ctx.save();
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(arena.minX - 30, arena.groundY);
    ctx.lineTo(arena.maxX + 30, arena.groundY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '8px monospace';
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`GROUND PLANE (Y=${arena.groundY})`, arena.minX + 10, arena.groundY + 12);
    ctx.restore();
  }

  private drawDebugBoxes(ctx: CanvasRenderingContext2D, fighter: Fighter): void {
    ctx.save();

    // 1. Character Root Pivot & Foot Anchor Point
    const fx = Math.round(fighter.x);
    const fy = Math.round(fighter.y);

    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx - 8, fy);
    ctx.lineTo(fx + 8, fy);
    ctx.moveTo(fx, fy - 8);
    ctx.lineTo(fx, fy + 8);
    ctx.stroke();

    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Visual Bounding Box (Cyan)
    const isCrouched = fighter.crouchTransition > 0.4;
    const boxH = isCrouched ? 44 : 70;
    const boxW = 34;
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(fx - boxW / 2, fy - boxH, boxW, boxH);
    ctx.setLineDash([]);

    // 3. Hurtbox (Green)
    const hurtbox = fighter.getWorldHurtbox();
    ctx.strokeStyle = '#00ff44';
    ctx.lineWidth = 1.5;
    ctx.fillStyle = 'rgba(0, 255, 68, 0.08)';
    ctx.fillRect(hurtbox.left, hurtbox.top, hurtbox.right - hurtbox.left, hurtbox.bottom - hurtbox.top);
    ctx.strokeRect(hurtbox.left, hurtbox.top, hurtbox.right - hurtbox.left, hurtbox.bottom - hurtbox.top);

    // 4. Hitbox (Red)
    const hitbox = fighter.getActiveWorldHitbox();
    if (hitbox) {
      ctx.strokeStyle = '#ff0033';
      ctx.fillStyle = 'rgba(255, 0, 51, 0.28)';
      ctx.lineWidth = 2;
      const w = hitbox.right - hitbox.left;
      const h = hitbox.bottom - hitbox.top;
      ctx.fillRect(hitbox.left, hitbox.top, w, h);
      ctx.strokeRect(hitbox.left, hitbox.top, w, h);
    }

    // 5. Live State Machine & Combat HUD floating above fighter
    const infoY = fy - boxH - 12;
    ctx.font = '7.5px monospace';

    // State Banner
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(fx - 55, infoY - 32, 110, 36);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(fx - 55, infoY - 32, 110, 36);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${fighter.stats.name}: ${fighter.state} (t:${fighter.stateTick})`, fx - 52, infoY - 24);

    if (fighter.currentMove) {
      const move = fighter.currentMove;
      let phaseText = '';
      if (fighter.state === 'ATTACK_STARTUP') phaseText = `STARTUP [${fighter.moveTick}/${move.startupTicks}]`;
      else if (fighter.state === 'ATTACK_ACTIVE') phaseText = `ACTIVE [${fighter.moveTick}/${move.activeTicks}]`;
      else if (fighter.state === 'ATTACK_RECOVERY') phaseText = `RECOVERY [${fighter.moveTick}/${move.recoveryTicks}]`;

      const canCancel = fighter.hasHitTarget && move.canCancelInto;
      ctx.fillStyle = canCancel ? '#00ff88' : '#ffaa00';
      ctx.fillText(`${move.name.slice(0, 12)} ${phaseText}`, fx - 52, infoY - 15);
      ctx.fillText(canCancel ? 'COMBO CANCEL: OPEN' : 'COMBO: LOCKED', fx - 52, infoY - 6);
    } else {
      ctx.fillStyle = '#88aacc';
      ctx.fillText(`POS: ${fx}, ${fy} (Grounded: ${fighter.isGrounded})`, fx - 52, infoY - 15);
      ctx.fillText(`CROUCH: ${(fighter.crouchTransition * 100).toFixed(0)}% | HIT: ${fighter.hitReactionType}`, fx - 52, infoY - 6);
    }

    ctx.restore();
  }

  private drawScreenVignette(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();
    const grad = ctx.createRadialGradient(w / 2, h / 2, w * 0.38, w / 2, h / 2, w * 0.68);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(1, 3, 8, 0.45)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
