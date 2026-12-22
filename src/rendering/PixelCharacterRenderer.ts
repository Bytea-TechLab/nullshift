// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
import { Fighter } from '../combat/Fighter';
import { CharacterProportions, SolvedSkeleton, Vec2 } from '../animation/SkeletonTypes';

export class PixelCharacterRenderer {
  /**
   * Renders a fully articulated, outlined, shaded cyberpunk pixel-art fighter
   * driven by the solved hierarchical 2D skeleton.
   */
  public static draw(
    ctx: CanvasRenderingContext2D,
    fighter: Fighter,
    skel: SolvedSkeleton,
    props: CharacterProportions,
    isSilhouette: boolean = false
  ): void {
    const { silhouetteType, primaryColor, secondaryColor, energyColor } = fighter.stats;
    const outline = isSilhouette ? energyColor : '#04060d';
    const pri = isSilhouette ? energyColor : primaryColor;
    const sec = isSilhouette ? energyColor : secondaryColor;
    const armorLight = isSilhouette ? energyColor : this.getArmorHighlight(silhouetteType);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Secondary Motion: Flowing Trenchcoat / Energy Scarf / Thruster Pack (Behind body)
    if (!isSilhouette) {
      this.drawBackAccessory(ctx, silhouetteType, skel, pri, sec, energyColor, fighter.stateTick);
    }

    // 2. Back Leg (Thigh -> Knee -> Shin -> Boot)
    this.drawArticulatedLeg(
      ctx,
      skel.backHip,
      skel.backKnee,
      skel.backAnkle,
      skel.backFootTip,
      props.legThickness,
      outline,
      pri,
      sec,
      energyColor,
      false,
      isSilhouette
    );

    // 3. Back Arm (Shoulder -> Elbow -> Forearm -> Hand)
    this.drawArticulatedArm(
      ctx,
      skel.backShoulder,
      skel.backElbow,
      skel.backHand,
      props.armThickness,
      outline,
      pri,
      sec,
      energyColor,
      false,
      isSilhouette
    );

    // PHASE off-hand void dagger on back hand
    if (silhouetteType === 'assassin' && !isSilhouette) {
      this.drawPhaseDagger(ctx, skel.backHand, skel.backHandAngle - 0.6, energyColor, 15, skel.pose.weaponGlow);
    }

    // 4. Pelvis & Armored Torso
    this.drawTorso(ctx, silhouetteType, skel, props, outline, pri, sec, armorLight, energyColor, isSilhouette);

    // 5. Front Leg (Thigh -> Glowing Knee Pad -> Shin -> Cyber-Boot)
    this.drawArticulatedLeg(
      ctx,
      skel.frontHip,
      skel.frontKnee,
      skel.frontAnkle,
      skel.frontFootTip,
      props.legThickness,
      outline,
      sec,
      armorLight,
      energyColor,
      true,
      isSilhouette
    );

    // 6. Articulated Head & Character Helmet/Visor
    this.drawHead(ctx, silhouetteType, skel, props, outline, pri, sec, armorLight, energyColor, fighter.stateTick, isSilhouette);

    // 7. Front Arm + Shoulder Pauldron
    this.drawArticulatedArm(
      ctx,
      skel.frontShoulder,
      skel.frontElbow,
      skel.frontHand,
      props.armThickness,
      outline,
      sec,
      armorLight,
      energyColor,
      true,
      isSilhouette
    );
    this.drawShoulderPauldron(ctx, silhouetteType, skel.frontShoulder, outline, sec, armorLight, energyColor, isSilhouette);

    // 8. Articulated Signature Weapon + Synchronized Kinetic Motion Smear
    if (!isSilhouette) {
      this.drawWeapon(ctx, silhouetteType, skel, energyColor, fighter.stateTick);
    }

    ctx.restore();
  }

  private static getArmorHighlight(type: string): string {
    switch (type) {
      case 'swordsman':
        return '#304970';
      case 'heavy':
        return '#6b5333';
      case 'assassin':
        return '#482a66';
      case 'blaster':
        return '#1e4a57';
      default:
        return '#334466';
    }
  }

  private static drawBoneSegment(
    ctx: CanvasRenderingContext2D,
    a: Vec2,
    b: Vec2,
    thickness: number,
    outlineColor: string,
    fillColor: string,
    highlightColor?: string
  ): void {
    // Crisp dark pixel-art outer contour
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = thickness + 2.4;
    ctx.beginPath();
    ctx.moveTo(Math.round(a.x), Math.round(a.y));
    ctx.lineTo(Math.round(b.x), Math.round(b.y));
    ctx.stroke();

    // Base armor fill
    ctx.strokeStyle = fillColor;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(Math.round(a.x), Math.round(a.y));
    ctx.lineTo(Math.round(b.x), Math.round(b.y));
    ctx.stroke();

    // Rim highlight on front/top edge
    if (highlightColor) {
      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = Math.max(1.2, thickness * 0.3);
      ctx.beginPath();
      ctx.moveTo(Math.round(a.x + 1), Math.round(a.y - 0.5));
      ctx.lineTo(Math.round(b.x + 1), Math.round(b.y - 0.5));
      ctx.stroke();
    }
  }

  private static drawArticulatedLeg(
    ctx: CanvasRenderingContext2D,
    hip: Vec2,
    knee: Vec2,
    ankle: Vec2,
    footTip: Vec2,
    thickness: number,
    outline: string,
    baseColor: string,
    accentColor: string,
    energyColor: string,
    isFront: boolean,
    isSilhouette: boolean
  ): void {
    // Thigh
    this.drawBoneSegment(ctx, hip, knee, thickness + 0.6, outline, baseColor, isFront && !isSilhouette ? accentColor : undefined);
    // Shin
    this.drawBoneSegment(ctx, knee, ankle, thickness, outline, baseColor, isFront && !isSilhouette ? accentColor : undefined);
    // Boot
    this.drawBoneSegment(ctx, ankle, footTip, thickness * 0.85, outline, '#0a0f1a');

    if (!isSilhouette) {
      // Glowing Knee Guard Plate
      ctx.fillStyle = isFront ? energyColor : accentColor;
      ctx.fillRect(Math.round(knee.x - 2), Math.round(knee.y - 2), 4, 4);
      // Boot neon sole accent
      if (isFront) {
        ctx.fillStyle = energyColor;
        ctx.fillRect(Math.round(ankle.x - 1), Math.round(ankle.y), 4, 2);
      }
    }
  }

  private static drawArticulatedArm(
    ctx: CanvasRenderingContext2D,
    shoulder: Vec2,
    elbow: Vec2,
    hand: Vec2,
    thickness: number,
    outline: string,
    baseColor: string,
    accentColor: string,
    energyColor: string,
    isFront: boolean,
    isSilhouette: boolean
  ): void {
    // Upper arm
    this.drawBoneSegment(ctx, shoulder, elbow, thickness + 0.4, outline, baseColor, isFront && !isSilhouette ? accentColor : undefined);
    // Forearm / Gauntlet
    this.drawBoneSegment(ctx, elbow, hand, thickness * 0.95, outline, baseColor, isFront && !isSilhouette ? accentColor : undefined);

    if (!isSilhouette) {
      // Elbow articulation rivet
      ctx.fillStyle = accentColor;
      ctx.fillRect(Math.round(elbow.x - 1.5), Math.round(elbow.y - 1.5), 3, 3);
      // Glowing gauntlet cuff
      if (isFront) {
        ctx.fillStyle = energyColor;
        ctx.fillRect(Math.round(hand.x - 2), Math.round(hand.y - 2), 4, 4);
      }
    }
  }

  private static drawShoulderPauldron(
    ctx: CanvasRenderingContext2D,
    type: string,
    shoulder: Vec2,
    outline: string,
    sec: string,
    highlight: string,
    energy: string,
    isSilhouette: boolean
  ): void {
    const sx = Math.round(shoulder.x);
    const sy = Math.round(shoulder.y);
    ctx.save();
    ctx.translate(sx, sy);

    if (type === 'heavy') {
      // BASTION colossal layered titan pauldron
      ctx.fillStyle = outline;
      ctx.fillRect(-8, -7, 16, 12);
      ctx.fillStyle = sec;
      ctx.fillRect(-7, -6, 14, 10);
      if (!isSilhouette) {
        ctx.fillStyle = highlight;
        ctx.fillRect(-6, -6, 12, 3);
        ctx.fillStyle = energy;
        ctx.shadowColor = energy;
        ctx.shadowBlur = 6;
        ctx.fillRect(-5, -1, 10, 2);
      }
    } else if (type === 'swordsman') {
      // VANTA sharp angled cyber-pauldron
      ctx.fillStyle = outline;
      ctx.fillRect(-5, -5, 11, 8);
      ctx.fillStyle = sec;
      ctx.fillRect(-4, -4, 9, 6);
      if (!isSilhouette) {
        ctx.fillStyle = energy;
        ctx.fillRect(-3, -3, 7, 1.5);
      }
    } else if (type === 'blaster') {
      // ZERO tactical rounded guard
      ctx.fillStyle = outline;
      ctx.fillRect(-5, -5, 10, 8);
      ctx.fillStyle = highlight;
      ctx.fillRect(-4, -4, 8, 6);
      if (!isSilhouette) {
        ctx.fillStyle = energy;
        ctx.fillRect(-2, -1, 5, 2);
      }
    } else {
      // PHASE sleek stealth shoulder pad
      ctx.fillStyle = sec;
      ctx.fillRect(-4, -3, 8, 6);
      if (!isSilhouette) {
        ctx.fillStyle = energy;
        ctx.fillRect(-3, -2, 5, 1.5);
      }
    }

    ctx.restore();
  }

  private static drawTorso(
    ctx: CanvasRenderingContext2D,
    type: string,
    skel: SolvedSkeleton,
    props: CharacterProportions,
    outline: string,
    pri: string,
    sec: string,
    highlight: string,
    energy: string,
    isSilhouette: boolean
  ): void {
    const midX = (skel.pelvis.x + skel.neck.x) / 2;
    const midY = (skel.pelvis.y + skel.neck.y) / 2;
    const h = props.torsoLength * skel.pose.torsoSquash;
    const w = props.torsoWidth;

    ctx.save();
    ctx.translate(Math.round(midX), Math.round(midY));
    ctx.rotate(skel.torsoAngle);

    // Tapered athletic/heavy armored torso silhouette
    const topW = w * 0.65;
    const botW = w * 0.45;

    ctx.beginPath();
    ctx.moveTo(-topW, -h / 2);
    ctx.lineTo(topW, -h / 2);
    ctx.lineTo(botW, h / 2);
    ctx.lineTo(-botW, h / 2);
    ctx.closePath();

    ctx.fillStyle = pri;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!isSilhouette) {
      // Chest armor plate
      ctx.fillStyle = sec;
      ctx.fillRect(-topW + 2, -h / 2 + 2, topW * 2 - 4, h * 0.55);
      // Specular top bevel
      ctx.fillStyle = highlight;
      ctx.fillRect(-topW + 3, -h / 2 + 2, topW * 2 - 6, 2.5);

      // Character-specific energy core / circuitry
      ctx.fillStyle = energy;
      ctx.shadowColor = energy;
      ctx.shadowBlur = 7;

      if (type === 'heavy') {
        // BASTION glowing circular gravity reactor core
        ctx.beginPath();
        ctx.arc(1, -2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(1, -2, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'swordsman') {
        // VANTA glowing vertical plasma conduits
        ctx.fillRect(-3, -h / 2 + 5, 2, h * 0.55);
        ctx.fillRect(2, -h / 2 + 5, 2, h * 0.55);
        ctx.fillRect(-4, -h / 2 + 3, 9, 2);
      } else if (type === 'assassin') {
        // PHASE sleek X-pattern energy harness
        ctx.strokeStyle = energy;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-4, -h / 2 + 4);
        ctx.lineTo(4, h / 2 - 4);
        ctx.moveTo(4, -h / 2 + 4);
        ctx.lineTo(-4, h / 2 - 4);
        ctx.stroke();
      } else {
        // ZERO quantum chest telemetry strip
        ctx.fillRect(-3, -h / 2 + 4, 7, 3);
        ctx.fillRect(-1, -h / 2 + 9, 4, 5);
      }

      // Waist energy belt buckle
      ctx.shadowBlur = 0;
      ctx.fillStyle = highlight;
      ctx.fillRect(-botW, h / 2 - 3, botW * 2, 3);
      ctx.fillStyle = energy;
      ctx.fillRect(-2, h / 2 - 3, 5, 3);
    }

    ctx.restore();
  }

  private static drawHead(
    ctx: CanvasRenderingContext2D,
    type: string,
    skel: SolvedSkeleton,
    props: CharacterProportions,
    outline: string,
    pri: string,
    sec: string,
    highlight: string,
    energy: string,
    tick: number,
    isSilhouette: boolean
  ): void {
    const r = props.headRadius;
    ctx.save();
    ctx.translate(Math.round(skel.head.x), Math.round(skel.head.y));
    ctx.rotate(skel.headAngle);

    // Base helmet contour
    ctx.fillStyle = outline;
    ctx.fillRect(-r - 1, -r - 1, r * 2 + 2, r * 2 + 2);
    ctx.fillStyle = type === 'assassin' ? pri : sec;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    if (!isSilhouette) {
      // Top helmet highlight
      ctx.fillStyle = highlight;
      ctx.fillRect(-r + 1, -r, r * 2 - 2, 2.5);

      ctx.shadowColor = energy;
      ctx.shadowBlur = 8;

      if (type === 'swordsman') {
        // VANTA dual-tone scanning cyber-visor + swept cyber crest
        ctx.fillStyle = sec;
        ctx.fillRect(-r - 2, -r - 2, 5, 3); // rear crest
        ctx.fillStyle = energy;
        ctx.fillRect(0, -2, r + 1, 3.5);
        const glint = Math.sin(tick * 0.22) * 1.5;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2 + glint, -1.2, 2.5, 1.5);
      } else if (type === 'heavy') {
        // BASTION heavy armored brow + fierce amber slit visor
        ctx.fillStyle = pri;
        ctx.fillRect(-r, -r, r * 2, 4);
        ctx.fillStyle = energy;
        ctx.fillRect(-1, -1.5, r + 1, 2.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, -1, 3, 1.2);
      } else if (type === 'assassin') {
        // PHASE stealth hood + sharp glowing violet eyes
        ctx.fillStyle = sec;
        ctx.fillRect(-r - 1, -r - 1, r * 2 + 1, 4);
        ctx.fillStyle = energy;
        ctx.fillRect(1, -2, 5, 2.2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(3.5, -1.5, 2, 1.2);
      } else {
        // ZERO precision tactical helm + emerald targeting monocle
        ctx.fillStyle = '#07141a';
        ctx.fillRect(-1, -3, r + 1, 5);
        ctx.fillStyle = energy;
        ctx.fillRect(1, -2, 5, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(3, -1, 2, 1.5);
      }
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  private static drawBackAccessory(
    ctx: CanvasRenderingContext2D,
    type: string,
    skel: SolvedSkeleton,
    pri: string,
    sec: string,
    energy: string,
    tick: number
  ): void {
    const sway = skel.pose.capeSway * 16 + Math.sin(tick * 0.16) * 2.5;
    if (type === 'swordsman') {
      // VANTA Glowing Plasma Shoulder Conduits (from Nano Banana concept art)
      ctx.save();
      ctx.strokeStyle = energy;
      ctx.shadowColor = energy;
      ctx.shadowBlur = 7;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(skel.chest.x - 6, skel.chest.y - 3, 6, Math.PI * 0.65, Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();

      // VANTA Cyber-Trenchcoat tails flowing from pelvis/chest
      const top = skel.chest;
      const tipX = skel.pelvis.x - 16 + sway;
      const tipY = Math.min(-4, skel.pelvis.y + 24);
      ctx.fillStyle = pri;
      ctx.beginPath();
      ctx.moveTo(top.x - 4, top.y + 4);
      ctx.quadraticCurveTo(skel.pelvis.x - 10 + sway * 0.5, skel.pelvis.y + 6, tipX, tipY);
      ctx.lineTo(tipX + 10, tipY - 2);
      ctx.quadraticCurveTo(skel.pelvis.x - 2 + sway * 0.3, skel.pelvis.y + 8, top.x + 2, top.y + 8);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = energy;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(top.x - 4, top.y + 4);
      ctx.quadraticCurveTo(skel.pelvis.x - 10 + sway * 0.5, skel.pelvis.y + 6, tipX, tipY);
      ctx.stroke();
    } else if (type === 'assassin') {
      // PHASE Twin Flowing Holographic Energy Scarf Ribbons (from Nano Banana concept art)
      const neck = skel.neck;
      ctx.save();
      ctx.strokeStyle = energy;
      ctx.shadowColor = energy;
      ctx.shadowBlur = 8;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(neck.x - 2, neck.y + 2);
      ctx.quadraticCurveTo(neck.x - 14 + sway * 0.6, neck.y + 2 + Math.sin(tick * 0.25) * 3, neck.x - 28 + sway, neck.y + 7);
      ctx.stroke();

      ctx.lineWidth = 2.0;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(neck.x - 2, neck.y + 4);
      ctx.quadraticCurveTo(neck.x - 12 + sway * 0.45, neck.y + 10 + Math.cos(tick * 0.22) * 3, neck.x - 22 + sway * 0.9, neck.y + 15);
      ctx.stroke();
      ctx.restore();
    } else if (type === 'blaster') {
      // ZERO 4 X-Shaped Quantum Stabilizer Wings + Thruster Pack (from Nano Banana concept art)
      const cx = Math.round(skel.chest.x - 6);
      const cy = Math.round(skel.chest.y - 3);
      ctx.save();
      const wingAngles = [-2.4, -1.9, 2.1, 2.6];
      for (const wa of wingAngles) {
        const wx = cx + Math.cos(wa) * 16;
        const wy = cy + Math.sin(wa) * 16;
        ctx.strokeStyle = '#04060d';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(wx, wy);
        ctx.stroke();

        ctx.strokeStyle = sec;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.strokeStyle = energy;
        ctx.shadowColor = energy;
        ctx.shadowBlur = 6;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(wa) * 8, cy + Math.sin(wa) * 8);
        ctx.lineTo(wx, wy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private static drawPhaseDagger(
    ctx: CanvasRenderingContext2D,
    hand: Vec2,
    angle: number,
    energy: string,
    len: number,
    glow: number
  ): void {
    const tipX = hand.x + Math.sin(angle) * len;
    const tipY = hand.y + Math.cos(angle) * len;
    ctx.save();
    ctx.strokeStyle = energy;
    ctx.shadowColor = energy;
    ctx.shadowBlur = 6 + glow * 8;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(hand.x, hand.y);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  private static drawWeapon(
    ctx: CanvasRenderingContext2D,
    type: string,
    skel: SolvedSkeleton,
    energy: string,
    tick: number
  ): void {
    const base = skel.weaponBase;
    const tip = skel.weaponTip;
    const glow = skel.pose.weaponGlow;
    const smear = skel.pose.weaponSmear;

    ctx.save();
    if (type === 'swordsman') {
      // VANTA Plasma Katana
      if (smear > 0.1) {
        ctx.strokeStyle = energy;
        ctx.globalAlpha = smear * 0.45;
        ctx.lineWidth = 10 * smear;
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.quadraticCurveTo((base.x + tip.x) / 2 - 8, (base.y + tip.y) / 2 - 14, tip.x, tip.y);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }

      // Hilt & Guard
      ctx.strokeStyle = '#1b2638';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(base.x - 3, base.y);
      ctx.lineTo(base.x + 3, base.y);
      ctx.stroke();

      // Glowing Plasma Blade
      ctx.strokeStyle = energy;
      ctx.shadowColor = energy;
      ctx.shadowBlur = 8 + glow * 10;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();

      // Hot White Core Edge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (type === 'heavy') {
      // BASTION Hydraulic Gravitational Gauntlet Fists
      ctx.fillStyle = '#04060d';
      ctx.fillRect(Math.round(base.x - 6), Math.round(base.y - 6), 12, 12);
      ctx.fillStyle = '#5c4424';
      ctx.fillRect(Math.round(base.x - 5), Math.round(base.y - 5), 10, 10);
      ctx.fillStyle = energy;
      ctx.shadowColor = energy;
      ctx.shadowBlur = 6 + glow * 10;
      ctx.fillRect(Math.round(base.x - 2), Math.round(base.y - 2), 6, 4);

      if (smear > 0.1) {
        ctx.strokeStyle = energy;
        ctx.globalAlpha = smear * 0.55;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(base.x, base.y, 12 + smear * 8, -0.8, 0.8);
        ctx.stroke();
      }
    } else if (type === 'assassin') {
      // PHASE Curved Void Dagger (Main Hand)
      const angle = skel.frontHandAngle + skel.pose.weaponAngleOffset;
      this.drawPhaseDagger(ctx, base, angle, energy, 20, glow);
      if (smear > 0.1) {
        ctx.strokeStyle = energy;
        ctx.globalAlpha = smear * 0.5;
        ctx.lineWidth = 6 * smear;
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.stroke();
      }
    } else if (type === 'blaster') {
      // ZERO Forearm Quantum Rail-Cannon
      const ang = Math.atan2(tip.y - base.y, tip.x - base.x);
      ctx.translate(Math.round(base.x), Math.round(base.y));
      ctx.rotate(ang);
      ctx.fillStyle = '#04060d';
      ctx.fillRect(-4, -5, 22, 10);
      ctx.fillStyle = '#183640';
      ctx.fillRect(-3, -4, 20, 8);
      // Glowing Railgun Coils
      ctx.fillStyle = energy;
      ctx.shadowColor = energy;
      ctx.shadowBlur = 6 + glow * 10;
      ctx.fillRect(2, -2, 14, 4);
      // Muzzle charge flare
      if (glow > 0.85 || smear > 0.1) {
        const flareR = 3 + Math.sin(tick * 0.8) * 1.5 + smear * 4;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(18, 0, flareR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
