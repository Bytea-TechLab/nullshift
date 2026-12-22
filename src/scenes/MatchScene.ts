import { Scene } from './Scene';
import { Fighter } from '../combat/Fighter';
import { FighterStats, FighterActionState, AttackType } from '../combat/Types';
import { ArenaDefinition, NEON_09 } from '../arenas/neon09';
import { CombatSystem } from '../combat/CombatSystem';
import { inputManager } from '../input/InputManager';
import { soundSystem } from '../core/SoundSystem';
import { effectsManager } from '../rendering/EffectsManager';
import { Renderer } from '../rendering/Renderer';
import { hud } from '../ui/HUD';
import { getVirtualCanvasCoords, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/Coords';
import { AIDifficulty, AI_DIFFICULTY_LABELS, CPUFighterAI } from '../ai/CPUFighterAI';
import { saveManager } from '../core/SaveManager';

export enum MatchFlowState {
  ROUND_INTRO,
  FIGHTING,
  ROUND_ENDED,
  MATCH_ENDED,
  PAUSED
}

export class MatchScene implements Scene {
  public p1: Fighter;
  public p2: Fighter;
  public arena: ArenaDefinition;
  public isTraining: boolean;
  public cpuAI: CPUFighterAI | null = null;
  public flowState: MatchFlowState = MatchFlowState.ROUND_INTRO;

  private renderer: Renderer;
  private currentRound: number = 1;
  private matchTimer: number = 90; // seconds
  private introTicks: number = 90;
  private roundOverTicks: number = 0;
  private slowMoSubTick: number = 0;
  private bannerText: string | null = 'ROUND 1';

  // Training mode features
  public dummyMode: 'idle' | 'block' | 'crouch' | 'ai' = 'idle';
  private trainingAI: CPUFighterAI = new CPUFighterAI('normal');
  private lastFrameAdvantage: number | null = null;

  private onMatchExit: () => void;
  private onArcadeNext?: (scoreDelta: number) => void;
  private arcadeStageTitle: string | null = null;
  private statsSaved: boolean = false;
  private koSfxTimer: number | null = null;
  private keyListener?: (e: KeyboardEvent) => void;
  private clickListener?: (e: MouseEvent) => void;

  constructor(
    canvas: HTMLCanvasElement,
    p1Stats: FighterStats,
    p2Stats: FighterStats,
    isTraining: boolean,
    onExit: () => void,
    arena: ArenaDefinition = NEON_09,
    cpuDifficulty: AIDifficulty | null = null,
    arcadeStageTitle: string | null = null,
    onArcadeNext?: (scoreDelta: number) => void
  ) {
    this.renderer = new Renderer(canvas);
    this.arena = arena;
    this.isTraining = isTraining;
    this.onMatchExit = onExit;
    this.arcadeStageTitle = arcadeStageTitle;
    this.onArcadeNext = onArcadeNext;
    if (cpuDifficulty && !isTraining) {
      this.cpuAI = new CPUFighterAI(cpuDifficulty);
    }

    this.p1 = new Fighter(1, p1Stats, 220, this.arena.groundY, 1);
    this.p2 = new Fighter(2, p2Stats, 500, this.arena.groundY, -1);

    const onUltimate = (fighter: Fighter, move: { name: string }) => {
      soundSystem.playSfx('super_flash');
      effectsManager.triggerSuperFlash(
        fighter.stats.name,
        move.name,
        fighter.stats.energyColor,
        fighter.x,
        fighter.y - 32,
        34
      );
    };
    this.p1.onUltimateActivated = onUltimate;
    this.p2.onUltimateActivated = onUltimate;
  }

  public init(): void {
    this.startRound(this.currentRound);

    this.keyListener = (e: KeyboardEvent) => {
      // Pause toggle
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (this.flowState === MatchFlowState.FIGHTING) {
          this.pauseMatch();
        } else if (this.flowState === MatchFlowState.PAUSED) {
          this.resumeMatch();
        }
      }

      // Animation & Combat Debug Overlay Toggle (available in any match / training)
      if (e.code === 'KeyB' || e.code === 'F1') {
        this.renderer.showDebugHitboxes = !this.renderer.showDebugHitboxes;
        effectsManager.spawnFloatingText(
          this.renderer.showDebugHitboxes ? 'DEBUG ANIMAÇÃO: ATIVADO' : 'DEBUG ANIMAÇÃO: DESATIVADO',
          360,
          200,
          '#ffff00'
        );
      }

      // Training mode shortcuts
      if (this.isTraining) {
        if (e.code === 'Backspace' || e.code === 'KeyH') {
          this.resetPositions();
          effectsManager.spawnFloatingText('POSIÇÕES REINICIADAS', 360, 180, '#00ffff');
        } else if (e.code === 'KeyN') {
          const modes: Array<'idle' | 'block' | 'crouch' | 'ai'> = ['idle', 'block', 'crouch', 'ai'];
          const nextIdx = (modes.indexOf(this.dummyMode) + 1) % modes.length;
          this.dummyMode = modes[nextIdx];
          const label =
            this.dummyMode === 'idle'
              ? 'MANEQUIM: PARADO'
              : this.dummyMode === 'block'
                ? 'MANEQUIM: BLOQUEIO'
                : this.dummyMode === 'crouch'
                  ? 'MANEQUIM: AGACHADO'
                  : 'MANEQUIM: IA ATIVA';
          effectsManager.spawnFloatingText(label, 360, 195, '#00ff88');
        } else if (e.code === 'KeyM' && this.flowState === MatchFlowState.FIGHTING) {
          this.p1.energy = 100;
          effectsManager.spawnFloatingText('ENERGIA MÁXIMA!', this.p1.x, this.p1.y - 75, '#ffff00');
        }
      }

      // Match Over shortcuts (R / Enter = Next Arcade Stage or Rematch, M = Menu)
      if (this.flowState === MatchFlowState.MATCH_ENDED) {
        if (e.code === 'KeyR' || e.code === 'Enter') {
          this.handlePrimaryPostMatchAction();
        } else if (e.code === 'KeyM') {
          this.onMatchExit();
        }
      }

      // Pause menu options
      if (this.flowState === MatchFlowState.PAUSED) {
        if (e.code === 'KeyR') {
          this.rematch();
        } else if (e.code === 'KeyM') {
          this.onMatchExit();
        }
      }
    };

    // Canvas click & touch interaction for dialogs
    let lastHandledTime = 0;
    this.clickListener = (e: MouseEvent | PointerEvent) => {
      const now = performance.now();
      if (now - lastHandledTime < 200) return;
      lastHandledTime = now;

      const coords = getVirtualCanvasCoords(this.renderer.canvas, e.clientX, e.clientY);
      const vx = coords.x;
      const vy = coords.y;

      if (this.flowState === MatchFlowState.PAUSED) {
        // Continuar button
        if (vx >= 160 && vx <= 320 && vy >= 108 && vy <= 132) {
          this.resumeMatch();
        }
        // Reiniciar button
        else if (vx >= 160 && vx <= 320 && vy >= 138 && vy <= 162) {
          this.rematch();
        }
        // Menu button
        else if (vx >= 160 && vx <= 320 && vy >= 168 && vy <= 192) {
          this.onMatchExit();
        }
        return;
      }

      if (this.flowState === MatchFlowState.MATCH_ENDED) {
        // Revanche / Próximo Estágio button
        if (vx >= 160 && vx <= 320 && vy >= 140 && vy <= 170) {
          this.handlePrimaryPostMatchAction();
        }
        // Menu button
        else if (vx >= 160 && vx <= 320 && vy >= 180 && vy <= 210) {
          this.onMatchExit();
        }
        return;
      }

      // Training bottom shortcuts tap
      if (this.isTraining && vy > 240) {
        if (vx < 220) {
          this.resetPositions();
          effectsManager.spawnFloatingText('POSIÇÕES REINICIADAS', 360, 180, '#00ffff');
        } else if (vx >= 220 && vx < 360) {
          this.renderer.showDebugHitboxes = !this.renderer.showDebugHitboxes;
          effectsManager.spawnFloatingText(
            this.renderer.showDebugHitboxes ? 'HITBOXES: ATIVADAS' : 'HITBOXES: DESATIVADAS',
            360,
            200,
            '#ffff00'
          );
        }
      }
    };

    window.addEventListener('keydown', this.keyListener);
    this.renderer.canvas.addEventListener('click', this.clickListener);
    this.renderer.canvas.addEventListener('pointerup', this.clickListener);
  }

  public pauseMatch(): void {
    this.flowState = MatchFlowState.PAUSED;
    inputManager.clearInputs();
  }

  public resumeMatch(): void {
    this.flowState = MatchFlowState.FIGHTING;
    inputManager.clearInputs();
  }

  private startRound(roundNum: number): void {
    this.currentRound = roundNum;
    this.matchTimer = 90;
    this.introTicks = 90;
    this.roundOverTicks = 0;
    this.flowState = MatchFlowState.ROUND_INTRO;

    this.bannerText = roundNum === 1 && this.arcadeStageTitle ? this.arcadeStageTitle : (roundNum === 3 ? 'ROUND FINAL' : `ROUND ${roundNum}`);
    this.p1.resetRound(220, this.arena.groundY, 1);
    this.p2.resetRound(500, this.arena.groundY, -1);
    hud.reset(this.p1.stats.maxHealth, this.p2.stats.maxHealth);
    if (this.cpuAI) this.cpuAI.reset();
    effectsManager.clear();
    inputManager.clearInputs();
    soundSystem.setMusicTheme(this.arena.theme);
    soundSystem.setMusicIntensity(roundNum >= 3 || this.arena.theme === 'singularity' ? 2 : 1);

    soundSystem.playSfx('announcer_fight');
  }

  private handlePrimaryPostMatchAction(): void {
    if (this.onArcadeNext && this.p1.roundsWon >= 2) {
      const score =
        1000 +
        Math.round(this.p1.totalDamageDealt * 0.5) +
        this.p1.maxComboDealt * 150 +
        this.p1.parriesLanded * 200 +
        this.p1.ultimatesUsed * 250;
      this.onArcadeNext(score);
      return;
    }
    this.rematch();
  }

  public resetPositions(): void {
    this.p1.resetRound(240, this.arena.groundY, 1);
    this.p2.resetRound(480, this.arena.groundY, -1);
    inputManager.clearInputs();
  }

  public rematch(): void {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.p1.resetMatchStats();
    this.p2.resetMatchStats();
    this.statsSaved = false;
    this.startRound(1);
  }

  public updateTick(): void {
    if (this.flowState === MatchFlowState.PAUSED) return;

    // Super-Flash cinematic freeze
    if (effectsManager.superFlashTicks > 0) {
      effectsManager.update();
      return;
    }

    // Hitstop freeze frame handling
    if (effectsManager.hitstopTicks > 0) {
      effectsManager.update();
      return;
    }

    // Dramatic KO slow-motion (runs simulation at 1/3 speed)
    if (effectsManager.slowMoTicks > 0) {
      effectsManager.update();
      this.slowMoSubTick++;
      if (this.slowMoSubTick % 3 !== 0) {
        return;
      }
    }

    inputManager.updateTicks();
    effectsManager.update();

    if (this.flowState === MatchFlowState.ROUND_INTRO) {
      this.introTicks--;
      if (this.introTicks === 30) {
        this.bannerText = 'LUTE!';
        soundSystem.playSfx('announcer_fight');
      } else if (this.introTicks <= 0) {
        this.bannerText = null;
        this.flowState = MatchFlowState.FIGHTING;
      }
      return;
    }

    if (this.flowState === MatchFlowState.FIGHTING) {
      // Decrement match timer
      if (!this.isTraining) {
        this.matchTimer -= 1 / 60;
        if (this.matchTimer <= 0) {
          this.matchTimer = 0;
          this.handleTimeout();
          return;
        }
      }

      // Gather inputs
      const p1Input = inputManager.getPlayerInput(1);
      let p2Input = this.cpuAI
        ? this.cpuAI.computeInput(this.p2, this.p1, this.arena)
        : inputManager.getPlayerInput(2);

      // Training mode dummy overrides
      if (this.isTraining) {
        if (this.dummyMode === 'ai') {
          p2Input = this.trainingAI.computeInput(this.p2, this.p1, this.arena);
        } else {
          p2Input = {
            left: false,
            right: false,
            up: false,
            down: this.dummyMode === 'crouch',
            lightAttack: false,
            heavyAttack: false,
            blockParry: this.dummyMode === 'block',
            special: false,
            dodge: false,
            burst: false,
            ultimate: false
          };
        }
      }

      // Update fighters
      this.p1.updateTick(p1Input, this.p2, this.arena);
      this.p2.updateTick(p2Input, this.p1, this.arena);

      // Spawn signature Ultimate VFX on first active tick
      this.spawnSignatureMoveVfx(this.p1);
      this.spawnSignatureMoveVfx(this.p2);

      // Dynamic Music Intensity Layering
      const lowHp =
        this.p1.health / this.p1.stats.maxHealth < 0.35 ||
        this.p2.health / this.p2.stats.maxHealth < 0.35;
      const highCombo = this.p1.comboHitsReceived >= 3 || this.p2.comboHitsReceived >= 3;
      soundSystem.setMusicIntensity(lowHp || highCombo || this.currentRound >= 3 ? 2 : 1);

      // Resolve combat collisions & actions
      const events = CombatSystem.resolve(this.p1, this.p2, this.arena);
      const koEvents = events.filter((e) => e.type === 'ko');
      for (const ev of events) {
        soundSystem.playSfx(ev.sfx, ev.defender.comboHitsReceived);

        if (ev.type === 'guard_break') {
          effectsManager.spawnHitSparks(ev.x, ev.y, '#ff5500', 28, ev.attacker.direction);
          effectsManager.spawnFloatingText('QUEBRA DE GUARDA!', ev.x, ev.y - 28, '#ff5500');
          effectsManager.triggerHitstop(14);
          effectsManager.triggerScreenShake(12, ev.attacker.direction, -0.2);
          effectsManager.triggerScreenFlash('#ff5500', 0.35);
          effectsManager.triggerFloorPulse(ev.x, '#ff5500');
          continue;
        }

        if (ev.type === 'throw_tech') {
          effectsManager.spawnHitSparks(ev.x, ev.y, '#00ffcc', 20);
          effectsManager.spawnFloatingText('QUEBRA DE AGARRÃO!', ev.x, ev.y - 24, '#00ffcc');
          effectsManager.triggerHitstop(10);
          effectsManager.triggerScreenShake(7, 0, -0.2);
          continue;
        }

        if (ev.type === 'hit') {
          if (this.isTraining && ev.attacker === this.p1 && ev.attacker.currentMove) {
            this.lastFrameAdvantage = ev.defender.hitstunDuration - ev.attacker.currentMove.recoveryTicks;
          }
          const hitstop = ev.hitstop || 4;
          const trauma = ev.shakeTrauma !== undefined ? ev.shakeTrauma * 12 : 4;
          effectsManager.triggerHitstop(hitstop);
          effectsManager.triggerScreenShake(
            trauma,
            ev.attacker.direction,
            ev.isHardKnockdown ? 0.6 : -0.15
          );
          effectsManager.spawnHitSparks(
            ev.x,
            ev.y,
            ev.attacker.stats.energyColor,
            ev.isUltimate ? 28 : 14,
            ev.attacker.direction
          );

          if (ev.attacker.stats.silhouetteType === 'swordsman' || ev.attacker.stats.silhouetteType === 'assassin') {
            effectsManager.spawnSlashArc(
              ev.x,
              ev.y,
              ev.attacker.stats.energyColor,
              ev.attacker.direction,
              ev.isUltimate ? 1.8 : 1.0
            );
          }

          if (ev.isHardKnockdown) {
            effectsManager.spawnDustCloud(ev.defender.x, this.arena.groundY, ev.attacker.direction, 8);
            effectsManager.triggerFloorPulse(ev.defender.x, ev.attacker.stats.energyColor);
          }

          if (ev.isUltimate) {
            effectsManager.triggerFloorPulse(ev.x, ev.attacker.stats.energyColor);
            effectsManager.spawnFloatingText('OVERDRIVE!!', ev.x, ev.y - 38, ev.attacker.stats.energyColor);
            effectsManager.spawnFloatingText(`-${ev.damage}`, ev.x, ev.y - 18, '#ffff00');
          } else if (ev.isThrow) {
            effectsManager.spawnFloatingText('AGARRÃO!', ev.x, ev.y - 32, '#ff66ff');
            effectsManager.spawnFloatingText(`-${ev.damage}`, ev.x, ev.y - 16, '#ff66ff');
          } else if (ev.guardBrokenBy) {
            effectsManager.spawnFloatingText(
              ev.guardBrokenBy === 'low' ? 'ABERTO (BAIXO)!' : 'ABERTO (AÉREO)!',
              ev.x,
              ev.y - 32,
              '#ff8800'
            );
            effectsManager.spawnFloatingText(`-${ev.damage}`, ev.x, ev.y - 16, '#ff8800');
          } else if (ev.isCounterHit) {
            effectsManager.spawnFloatingText('COUNTER!', ev.x, ev.y - 32, '#ffcc00');
            effectsManager.spawnFloatingText(`-${ev.damage}`, ev.x, ev.y - 16, '#ffcc00');
          } else if (ev.isPunish) {
            soundSystem.playSfx('punish_impact');
            effectsManager.spawnFloatingText('PUNISH!', ev.x, ev.y - 32, '#00ffaa');
            effectsManager.spawnFloatingText(`-${ev.damage}`, ev.x, ev.y - 16, '#00ffaa');
          } else {
            // Distinct color for scaled combo damage vs clean unscaled damage
            const dmgColor = ev.isScaled ? '#ff9966' : '#ff4444';
            effectsManager.spawnFloatingText(`-${ev.damage}`, ev.x, ev.y - 15, dmgColor);
          }

          if (
            ev.isUltimate ||
            ev.attacker.currentMove?.type === AttackType.SPECIAL ||
            ev.attacker.currentMove?.type === AttackType.HEAVY ||
            ev.isCounterHit ||
            ev.isPunish
          ) {
            effectsManager.triggerScreenFlash(ev.attacker.stats.energyColor, ev.isUltimate ? 0.45 : 0.22);
            effectsManager.triggerFloorPulse(ev.x, ev.attacker.stats.energyColor);
          }
        } else if (ev.type === 'armor') {
          effectsManager.spawnArmorAbsorb(ev.x, ev.y);
          effectsManager.spawnFloatingText('BLINDAGEM!', ev.x, ev.y - 24, '#ffaa00');
          effectsManager.triggerHitstop(ev.hitstop || 6);
          effectsManager.triggerScreenShake(6, -ev.attacker.direction, 0);
        } else if (ev.type === 'clash') {
          effectsManager.spawnHitSparks(ev.x, ev.y, '#ffff00', 22);
          effectsManager.spawnFloatingText('CLASH!', ev.x, ev.y - 20, '#ffff00');
          effectsManager.triggerHitstop(ev.hitstop || 6);
          effectsManager.triggerScreenShake(8, 0, -0.3);
        } else if (ev.type === 'parry') {
          effectsManager.spawnParryFlash(ev.x, ev.y);
          effectsManager.spawnFloatingText('PARRY!', ev.x, ev.y - 24, '#00ffff');
          effectsManager.triggerHitstop(ev.hitstop || 14);
          effectsManager.triggerScreenShake(10, -ev.attacker.direction, -0.2);
          effectsManager.triggerScreenFlash('#00ffff', 0.35);
          effectsManager.triggerFloorPulse(ev.x, '#00ffff');
        } else if (ev.type === 'block') {
          if (this.isTraining && ev.attacker === this.p1 && ev.attacker.currentMove) {
            this.lastFrameAdvantage = ev.attacker.currentMove.blockstunTicks - ev.attacker.currentMove.recoveryTicks;
          }
          effectsManager.spawnBlockImpact(ev.x, ev.y, ev.damage > 0);
          if (ev.damage > 0) {
            effectsManager.spawnFloatingText(`-${ev.damage} CHIP`, ev.x, ev.y - 12, '#66ccff');
          } else {
            effectsManager.spawnFloatingText('BLOQUEIO', ev.x, ev.y - 10, '#88bbff');
          }
          effectsManager.triggerHitstop(ev.hitstop || 3);
          effectsManager.triggerScreenShake(3, ev.attacker.direction, 0);
        } else if (ev.type === 'burst') {
          effectsManager.spawnBurstWave(ev.x, ev.y, ev.attacker.stats.energyColor);
          effectsManager.spawnFloatingText('RUPTURA!', ev.x, ev.y - 25, '#ffff00');
          effectsManager.triggerHitstop(8);
          effectsManager.triggerScreenShake(11, 0, -0.4);
          effectsManager.triggerFloorPulse(ev.x, ev.attacker.stats.energyColor);
        } else if (ev.type === 'ko') {
          effectsManager.spawnHitSparks(ev.x, ev.y, '#ff0033', 38);
          effectsManager.spawnFloatingText(koEvents.length >= 2 ? 'DOUBLE K.O.!' : 'K.O.!', ev.x, ev.y - 30, '#ff0033');
          effectsManager.triggerHitstop(28);
          effectsManager.triggerSlowMo(52);
          effectsManager.triggerScreenShake(15, ev.attacker.direction, -0.35);
          effectsManager.triggerScreenFlash('#ffffff', 0.65);
          effectsManager.triggerFloorPulse(ev.x, '#ff0033');
        }
      }

      if (koEvents.length > 0) {
        if (this.isTraining) {
          // In Training mode, keep session alive by restoring HP cleanly after impact
          this.p1.health = this.p1.stats.maxHealth;
          this.p2.health = this.p2.stats.maxHealth;
          this.p1.transitionTo(FighterActionState.IDLE);
          this.p2.transitionTo(FighterActionState.KNOCKDOWN);
          effectsManager.spawnFloatingText('HP RESTAURADO (TREINO)', 360, 175, '#00ff88');
        } else if (koEvents.length >= 2) {
          this.handleDoubleKo();
        } else {
          this.handleKo(koEvents[0].attacker, koEvents[0].defender);
        }
        return;
      }
      return;
    }

    if (this.flowState === MatchFlowState.ROUND_ENDED) {
      this.roundOverTicks++;
      // Neutralize inputs during round-over decay so fighters cannot fire moves after K.O.
      const neutral = {
        left: false,
        right: false,
        up: false,
        down: false,
        lightAttack: false,
        heavyAttack: false,
        blockParry: false,
        special: false,
        dodge: false,
        burst: false,
        ultimate: false
      };
      this.p1.updateTick(neutral, this.p2, this.arena);
      this.p2.updateTick(neutral, this.p1, this.arena);

      if (this.roundOverTicks >= 120) {
        if (this.p1.roundsWon >= 2 || this.p2.roundsWon >= 2) {
          this.flowState = MatchFlowState.MATCH_ENDED;
          const winner = this.p1.roundsWon >= 2 ? this.p1 : this.p2;
          const loser = this.p1.roundsWon >= 2 ? this.p2 : this.p1;
          winner.transitionTo(FighterActionState.VICTORY);
          loser.transitionTo(FighterActionState.KNOCKDOWN);
          this.bannerText = `VITÓRIA DE ${winner.stats.name}!`;
          if (!this.isTraining && !this.statsSaved) {
            this.statsSaved = true;
            saveManager.recordMatchResult({
              won: this.p1.roundsWon >= 2,
              damageDealt: this.p1.totalDamageDealt,
              maxCombo: this.p1.maxComboDealt,
              parries: this.p1.parriesLanded,
              overdrives: this.p1.ultimatesUsed
            });
          }
        } else {
          this.startRound(this.currentRound + 1);
        }
      }
    }
  }

  private handleKo(winner: Fighter, _loser: Fighter): void {
    winner.roundsWon++;
    this.bannerText = 'K.O.!';
    this.flowState = MatchFlowState.ROUND_ENDED;
    this.roundOverTicks = 0;
    if (this.koSfxTimer !== null) clearTimeout(this.koSfxTimer);
    this.koSfxTimer = window.setTimeout(() => {
      this.koSfxTimer = null;
      soundSystem.playSfx('round_win');
    }, 350);
  }

  private handleDoubleKo(): void {
    this.p1.roundsWon++;
    this.p2.roundsWon++;
    this.bannerText = 'DOUBLE K.O.!';
    this.flowState = MatchFlowState.ROUND_ENDED;
    this.roundOverTicks = 0;
    if (this.koSfxTimer !== null) clearTimeout(this.koSfxTimer);
    this.koSfxTimer = window.setTimeout(() => {
      this.koSfxTimer = null;
      soundSystem.playSfx('round_win');
    }, 350);
  }

  private handleTimeout(): void {
    this.bannerText = 'TEMPO!';
    soundSystem.playSfx('announcer_fight');
    this.flowState = MatchFlowState.ROUND_ENDED;
    this.roundOverTicks = 0;

    if (this.p1.health > this.p2.health) {
      this.p1.roundsWon++;
    } else if (this.p2.health > this.p1.health) {
      this.p2.roundsWon++;
    } else {
      // Tie: both receive a round win
      this.p1.roundsWon++;
      this.p2.roundsWon++;
    }
  }

  private spawnSignatureMoveVfx(fighter: Fighter): void {
    if (fighter.state !== FighterActionState.ATTACK_ACTIVE || fighter.moveTick !== 1 || !fighter.currentMove) {
      return;
    }
    const id = fighter.currentMove.id;
    const color = fighter.stats.energyColor;
    if (id === 'zero_ultimate') {
      effectsManager.spawnBeamBlast(fighter.x + fighter.direction * 24, fighter.y - 36, fighter.direction, 320, color);
      effectsManager.triggerScreenShake(10);
    } else if (id === 'zero_special') {
      effectsManager.spawnBeamBlast(fighter.x + fighter.direction * 24, fighter.y - 36, fighter.direction, 110, color);
    } else if (id === 'bastion_ultimate') {
      effectsManager.spawnGroundSlam(fighter.x + fighter.direction * 35, this.arena.groundY, color);
      effectsManager.triggerScreenShake(11);
    } else if (id === 'phase_ultimate') {
      effectsManager.spawnVoidRift(fighter.x + fighter.direction * 20, fighter.y - 34, color);
    } else if (id === 'vanta_ultimate') {
      effectsManager.spawnSlashArc(fighter.x + fighter.direction * 45, fighter.y - 36, color, fighter.direction, 2.0);
      effectsManager.triggerFloorPulse(fighter.x + fighter.direction * 30, color);
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // Render world, characters, effects, parallax
    this.renderer.render(this.p1, this.p2, this.arena);

    const p2Suffix = this.cpuAI ? `[IA: ${AI_DIFFICULTY_LABELS[this.cpuAI.difficulty]}]` : '';

    // Render HUD
    hud.render(
      ctx,
      this.p1,
      this.p2,
      this.matchTimer,
      this.currentRound,
      this.bannerText,
      this.isTraining,
      p2Suffix
    );

    // Training mode on-screen HUD helpers + live cancel window telemetry
    if (this.isTraining) {
      ctx.save();
      const cancelOpen = Boolean(
        this.p1.hasHitTarget &&
          this.p1.currentMove &&
          (this.p1.currentMove.canCancelInto || this.p1.currentMove.jumpCancelOnHit) &&
          (this.p1.state === FighterActionState.ATTACK_ACTIVE ||
            (this.p1.state === FighterActionState.ATTACK_RECOVERY && this.p1.moveTick <= 6))
      );

      // Top-center subtle Training Telemetry pill (below timer)
      ctx.fillStyle = 'rgba(4, 10, 20, 0.82)';
      ctx.fillRect(118, 42, 244, 15);
      ctx.strokeStyle = cancelOpen ? '#00ff88' : '#1f3654';
      ctx.lineWidth = 1;
      ctx.strokeRect(118, 42, 244, 15);
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = cancelOpen ? '#00ff88' : '#88bbee';
      const faText =
        this.lastFrameAdvantage === null
          ? 'ADV: --'
          : `ADV: ${this.lastFrameAdvantage >= 0 ? '+' : ''}${this.lastFrameAdvantage}f`;
      ctx.fillText(
        `MAX COMBO: ${this.p1.maxComboDealt} | ${faText} | ${cancelOpen ? 'CANCEL: ABERTO!' : `MANEQUIM: ${this.dummyMode.toUpperCase()}`}`,
        240,
        52
      );

      // Bottom training shortcuts (shifted slightly up so PC Controls Panel sits cleanly below)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(6, VIRTUAL_HEIGHT - 22, 468, 16);
      ctx.font = '7.5px monospace';
      ctx.fillStyle = '#00ffff';
      ctx.textAlign = 'left';
      ctx.fillText(
        `[H] RESET | [B] HITBOX | [N] MANEQUIM:${this.dummyMode.toUpperCase()} | [M] ENERGIA MAX | [C] CONTROLES`,
        12,
        VIRTUAL_HEIGHT - 11
      );
      ctx.restore();
    }

    // Match Ended Dialog
    if (this.flowState === MatchFlowState.MATCH_ENDED) {
      this.renderGameOverDialog(ctx);
    }

    // Pause Dialog
    if (this.flowState === MatchFlowState.PAUSED) {
      this.renderPauseDialog(ctx);
    }
  }

  private renderGameOverDialog(ctx: CanvasRenderingContext2D): void {
    const w = VIRTUAL_WIDTH;
    const h = VIRTUAL_HEIGHT;
    ctx.save();
    ctx.fillStyle = 'rgba(2, 5, 12, 0.85)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 10;
    ctx.fillText('FIM DE COMBATE', w / 2, 52);

    ctx.shadowBlur = 0;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(this.bannerText ?? '', w / 2, 74);

    // Match Telemetry / Combat Statistics Box
    ctx.fillStyle = 'rgba(10, 18, 32, 0.9)';
    ctx.fillRect(w / 2 - 155, 84, 310, 48);
    ctx.strokeStyle = '#1f3654';
    ctx.lineWidth = 1;
    ctx.strokeRect(w / 2 - 155, 84, 310, 48);

    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = '#00e5ff';
    ctx.textAlign = 'left';
    ctx.fillText(
      `P1 ${this.p1.stats.name} | DANO: ${this.p1.totalDamageDealt} | MAX COMBO: ${this.p1.maxComboDealt} | PARRY: ${this.p1.parriesLanded} | ULT: ${this.p1.ultimatesUsed}`,
      w / 2 - 147,
      102
    );
    ctx.fillStyle = '#ff6699';
    ctx.fillText(
      `P2 ${this.p2.stats.name} | DANO: ${this.p2.totalDamageDealt} | MAX COMBO: ${this.p2.maxComboDealt} | PARRY: ${this.p2.parriesLanded} | ULT: ${this.p2.ultimatesUsed}`,
      w / 2 - 147,
      120
    );
    ctx.textAlign = 'center';

    // Buttons
    ctx.fillStyle = 'rgba(0, 229, 255, 0.2)';
    ctx.fillRect(w / 2 - 80, 140, 160, 30);
    ctx.strokeStyle = '#00e5ff';
    ctx.strokeRect(w / 2 - 80, 140, 160, 30);
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#00f3ff';
    const primaryBtnText = this.onArcadeNext && this.p1.roundsWon >= 2 ? '[ENTER] PRÓXIMO ESTÁGIO' : '[R] REVANCHE';
    ctx.fillText(primaryBtnText, w / 2, 159);

    ctx.fillStyle = 'rgba(255, 0, 85, 0.2)';
    ctx.fillRect(w / 2 - 80, 180, 160, 30);
    ctx.strokeStyle = '#ff0055';
    ctx.strokeRect(w / 2 - 80, 180, 160, 30);
    ctx.fillStyle = '#ff6699';
    ctx.fillText('[M] MENU PRINCIPAL', w / 2, 199);

    ctx.restore();
  }

  private getCharacterComboTips(fighterId: string): string[] {
    switch (fighterId) {
      case 'bastion':
        return [
          'F → F → G  |  →+G (Overhead)  |  V / F+G (Agarrão)',
          'F → S+G (Rasteira) → W → F → G (Aéreo)',
          'No Ar: S+F/G (Ataque Descendente)',
          'F → G → R → Q (Colapso Gravitacional)'
        ];
      case 'phase':
        return [
          'F → F → G → ESP (Blink)  |  V / F+G (Agarrão)',
          'F → S+G (Baixo) → W → F → W → G (Duplo Aéreo)',
          '→+G (Overhead)  |  No Ar: S+F/G (Descendente)',
          'S+F → G → Q (Ruptura Espacial)'
        ];
      case 'zero':
        return [
          'F → G → R  |  →+G (Overhead)  |  V / F+G (Agarrão)',
          'F → S+G (Baixo) → W → F → G (Rajada Aérea)',
          'No Ar: S+F/G (Ataque Descendente)',
          'F → G → Q (Protocolo Ômega)'
        ];
      case 'vanta':
      default:
        return [
          'F → F → G  |  →+G (Overhead)  |  V / F+G (Agarrão)',
          'F → S+G (Baixo) → W → F → G (Guilotina)',
          'No Ar: S+F/G (Ataque Descendente)',
          'F → G → R → Q (Corte Singularidade)'
        ];
    }
  }

  private renderPauseDialog(ctx: CanvasRenderingContext2D): void {
    const w = VIRTUAL_WIDTH;
    const h = VIRTUAL_HEIGHT;
    ctx.save();
    ctx.fillStyle = 'rgba(2, 5, 12, 0.90)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 10;
    ctx.fillText('JOGO PAUSADO', w / 2, 42);
    ctx.shadowBlur = 0;

    // 1. Continuar
    ctx.fillStyle = 'rgba(0, 229, 255, 0.2)';
    ctx.fillRect(w / 2 - 80, 108, 160, 24);
    ctx.strokeStyle = '#00e5ff';
    ctx.strokeRect(w / 2 - 80, 108, 160, 24);
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.fillText('CONTINUAR', w / 2, 124);

    // 2. Reiniciar
    ctx.fillStyle = 'rgba(255, 170, 0, 0.2)';
    ctx.fillRect(w / 2 - 80, 138, 160, 24);
    ctx.strokeStyle = '#ffaa00';
    ctx.strokeRect(w / 2 - 80, 138, 160, 24);
    ctx.fillStyle = '#ffaa00';
    ctx.fillText('REINICIAR PARTIDA', w / 2, 154);

    // 3. Menu
    ctx.fillStyle = 'rgba(255, 0, 85, 0.2)';
    ctx.fillRect(w / 2 - 80, 168, 160, 24);
    ctx.strokeStyle = '#ff0055';
    ctx.strokeRect(w / 2 - 80, 168, 160, 24);
    ctx.fillStyle = '#ff6699';
    ctx.fillText('MENU PRINCIPAL', w / 2, 184);

    // Character-Specific Verified Combo Guide Panel (bottom)
    const tips = this.getCharacterComboTips(this.p1.stats.id);
    ctx.fillStyle = 'rgba(10, 18, 34, 0.92)';
    ctx.fillRect(42, 202, 396, 58);
    ctx.strokeStyle = this.p1.stats.energyColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(42, 202, 396, 58);

    ctx.textAlign = 'left';
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = this.p1.stats.energyColor;
    ctx.fillText(`ROTAS DE COMBO // ${this.p1.stats.name} (P1)`, 50, 214);

    ctx.font = '7.5px monospace';
    ctx.fillStyle = '#d8e8f8';
    tips.forEach((tip, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      ctx.fillText(`• ${tip}`, 50 + col * 196, 229 + row * 15);
    });

    ctx.restore();
  }

  public destroy(): void {
    if (this.koSfxTimer !== null) {
      clearTimeout(this.koSfxTimer);
      this.koSfxTimer = null;
    }
    soundSystem.setMusicIntensity(0);
    if (this.keyListener) window.removeEventListener('keydown', this.keyListener);
    if (this.clickListener) {
      this.renderer.canvas.removeEventListener('click', this.clickListener);
      this.renderer.canvas.removeEventListener('pointerup', this.clickListener);
    }
  }
}
