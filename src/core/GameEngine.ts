// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
import { Scene } from '../scenes/Scene';
import { TitleScene } from '../scenes/TitleScene';
import { ModeSelectScene, GameMode } from '../scenes/ModeSelectScene';
import { CharacterSelectScene } from '../scenes/CharacterSelectScene';
import { MatchScene, MatchFlowState } from '../scenes/MatchScene';
import { SettingsScene } from '../scenes/SettingsScene';
import { ProfileScene } from '../scenes/ProfileScene';
import { ArcadeEndingScene } from '../scenes/ArcadeEndingScene';
import { CreditsScene } from '../scenes/CreditsScene';
import { FighterStats, FighterActionState } from '../combat/Types';
import { VANTA_STATS, BASTION_STATS } from '../characters/roster';
import { ArenaDefinition, NEON_09, NULL_SINGULARITY } from '../arenas/neon09';
import { AIDifficulty } from '../ai/CPUFighterAI';
import { ArcadeStage, BOSS_NULL_OMEGA, buildArcadeLadder } from '../modes/ArcadeMode';
import { TouchOverlay } from '../ui/TouchOverlay';
import { KeyboardControlsOverlay, isTouchPrimaryViewport } from '../ui/KeyboardControlsOverlay';
import { inputManager } from '../input/InputManager';
import { saveManager } from './SaveManager';
import { soundSystem } from './SoundSystem';
import { effectsManager } from '../rendering/EffectsManager';
import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from './Coords';

export class GameEngine {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;
  public currentScene: Scene | null = null;
  public touchOverlay: TouchOverlay;
  public keyboardOverlay: KeyboardControlsOverlay;

  private readonly NATIVE_WIDTH = VIRTUAL_WIDTH;
  private readonly NATIVE_HEIGHT = VIRTUAL_HEIGHT;
  private renderScale: number = 3;
  private readonly MS_PER_TICK = 1000 / 60; // 16.666 ms
  private accumulator: number = 0;
  private lastTime: number = 0;
  private isRunning: boolean = false;
  private transitionTicks: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.width = this.NATIVE_WIDTH * this.renderScale;
    this.canvas.height = this.NATIVE_HEIGHT * this.renderScale;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Context failed');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = true;

    this.touchOverlay = new TouchOverlay();
    this.keyboardOverlay = new KeyboardControlsOverlay();
    inputManager.onClear = () => {
      this.touchOverlay.resetAllInputs();
    };
    this.touchOverlay.onPauseClicked = () => {
      if (this.currentScene instanceof MatchScene) {
        if (this.currentScene.flowState === MatchFlowState.FIGHTING) {
          this.currentScene.pauseMatch();
        } else if (this.currentScene.flowState === MatchFlowState.PAUSED) {
          this.currentScene.resumeMatch();
        }
      }
    };

    this.setupResize();
    this.setupVisibility();
    this.setupFullscreenShortcut();

    // Hydrate persisted user settings
    const saved = saveManager.getProfile().settings;
    soundSystem.masterVolume = saved.masterVolume;
    soundSystem.musicVolume = saved.musicVolume;
    soundSystem.sfxVolume = saved.sfxVolume;
    soundSystem.uiVolume = saved.uiVolume;
    soundSystem.isMuted = saved.isMuted;
    effectsManager.screenShakeEnabled = saved.screenShakeEnabled;
    effectsManager.screenShakeIntensity = saved.screenShakeIntensity;
    if (saved.p1KeyOverrides) {
      inputManager.applyP1KeyOverrides(saved.p1KeyOverrides);
    }
  }

  private setupResize(): void {
    const resize = () => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      // Scale to fit maintaining 16:9 ratio at native HD/Retina backing resolution
      const scale = Math.min(windowWidth / this.NATIVE_WIDTH, windowHeight / this.NATIVE_HEIGHT);
      const displayWidth = Math.floor(this.NATIVE_WIDTH * scale);
      const displayHeight = Math.floor(this.NATIVE_HEIGHT * scale);

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetScale = Math.min(4, Math.max(2, (displayWidth * dpr) / this.NATIVE_WIDTH));
      this.renderScale = targetScale;
      this.canvas.width = Math.round(this.NATIVE_WIDTH * targetScale);
      this.canvas.height = Math.round(this.NATIVE_HEIGHT * targetScale);

      this.canvas.style.width = `${displayWidth}px`;
      this.canvas.style.height = `${displayHeight}px`;
      this.syncMatchOverlays();
    };

    window.addEventListener('resize', resize);
    resize();
  }

  private setupFullscreenShortcut(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.code === 'F11' || (e.altKey && e.code === 'Enter')) {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    });
  }

  private setupVisibility(): void {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.accumulator = 0;
      }
    });
  }

  public start(): void {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    if (params && params.get('scene') === 'boss') {
      this.startMatch(
        VANTA_STATS,
        BOSS_NULL_OMEGA,
        false,
        NULL_SINGULARITY,
        'hard',
        'CHEFE FINAL // NULL SINGULARITY'
      );
    } else if (params && params.get('scene') === 'match') {
      this.startMatch(VANTA_STATS, BASTION_STATS, true);
      if (this.currentScene instanceof MatchScene) {
        if (params.get('debug') === '1') {
          (this.currentScene as unknown as { renderer: { showDebugHitboxes: boolean } }).renderer.showDebugHitboxes = true;
        }
        if (params.get('crouch') === '1') {
          this.currentScene.p1.state = FighterActionState.CROUCH;
          this.currentScene.p1.crouchTransition = 1.0;
          this.currentScene.dummyMode = 'crouch';
        }
      }
    } else {
      this.goToTitle();
    }
    this.isRunning = true;
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private loop(now: number): void {
    if (!this.isRunning) return;

    let delta = now - this.lastTime;
    this.lastTime = now;

    // Prevent spiral of death on tab unfocus
    if (delta > 250) delta = 250;
    this.accumulator += delta;

    // Fixed 60Hz tick simulation
    while (this.accumulator >= this.MS_PER_TICK) {
      if (this.currentScene) {
        this.currentScene.updateTick();
      }
      this.accumulator -= this.MS_PER_TICK;
    }

    // Render frame at native HiDPI resolution using virtual 480x270 coordinate space
    if (this.currentScene) {
      this.ctx.setTransform(this.renderScale, 0, 0, this.renderScale, 0, 0);
      this.currentScene.render(this.ctx);

      // Stylized diagonal cyber-wipe scene transition
      if (this.transitionTicks > 0) {
        this.transitionTicks--;
        const p = this.transitionTicks / 12;
        this.ctx.save();
        this.ctx.fillStyle = `rgba(3, 6, 16, ${p * 0.92})`;
        this.ctx.fillRect(0, 0, this.NATIVE_WIDTH, this.NATIVE_HEIGHT);
        this.ctx.fillStyle = '#00e5ff';
        this.ctx.fillRect(0, this.NATIVE_HEIGHT * (1 - p), this.NATIVE_WIDTH, 2);
        this.ctx.restore();
      }
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  public switchScene(scene: Scene): void {
    if (this.currentScene) {
      this.currentScene.destroy();
    }
    this.currentScene = scene;
    this.currentScene.init();
    this.transitionTicks = 12;

    // Show Keyboard Controls on PC or Touch Controls on Mobile during active match
    this.syncMatchOverlays();
  }

  private syncMatchOverlays(): void {
    const inMatch = this.currentScene instanceof MatchScene;
    const isTouch = isTouchPrimaryViewport();
    this.touchOverlay.setVisible(inMatch && isTouch);
    this.keyboardOverlay.setVisible(inMatch && !isTouch);
  }

  public goToTitle(): void {
    this.switchScene(
      new TitleScene(() => {
        this.goToModeSelect();
      })
    );
  }

  public goToModeSelect(): void {
    this.switchScene(
      new ModeSelectScene((mode: GameMode, cpuDifficulty?: AIDifficulty) => {
        if (mode === 'arcade') {
          this.goToArcadeSelect();
        } else if (mode === 'cpu') {
          this.goToCharacterSelect(false, cpuDifficulty || 'normal');
        } else if (mode === 'versus') {
          this.goToCharacterSelect(false, null);
        } else if (mode === 'training') {
          this.goToCharacterSelect(true, null);
        } else if (mode === 'profile') {
          this.goToProfile();
        } else if (mode === 'settings') {
          this.goToSettings();
        } else if (mode === 'credits') {
          this.goToCredits(false);
        }
      })
    );
  }

  public goToCredits(isPostArcade: boolean = false): void {
    this.switchScene(
      new CreditsScene(() => {
        this.goToModeSelect();
      }, isPostArcade)
    );
  }

  public goToArcadeSelect(): void {
    this.switchScene(
      new CharacterSelectScene(
        true,
        (p1: FighterStats) => {
          const ladder = buildArcadeLadder(p1);
          this.runArcadeStage(p1, ladder, 0, 0);
        },
        () => {
          this.goToModeSelect();
        },
        'normal'
      )
    );
  }

  private runArcadeStage(player: FighterStats, ladder: ArcadeStage[], stageIdx: number, scoreSoFar: number): void {
    const stage = ladder[stageIdx];
    if (!stage) {
      saveManager.recordArcadeClear(player.id, scoreSoFar);
      this.switchScene(
        new ArcadeEndingScene(player, scoreSoFar, () => {
          this.goToCredits(true);
        })
      );
      return;
    }

    this.startMatch(
      player,
      stage.opponent,
      false,
      stage.arena,
      stage.difficulty,
      stage.title,
      (scoreDelta: number) => {
        this.runArcadeStage(player, ladder, stageIdx + 1, scoreSoFar + scoreDelta);
      }
    );
  }

  public goToProfile(): void {
    this.switchScene(
      new ProfileScene(() => {
        this.goToModeSelect();
      })
    );
  }

  public goToCharacterSelect(isTraining: boolean, cpuDifficulty: AIDifficulty | null = null): void {
    this.switchScene(
      new CharacterSelectScene(
        isTraining,
        (p1: FighterStats, p2: FighterStats, arena: ArenaDefinition) => {
          this.startMatch(p1, p2, isTraining, arena, cpuDifficulty);
        },
        () => {
          this.goToModeSelect();
        },
        cpuDifficulty
      )
    );
  }

  public startMatch(
    p1: FighterStats,
    p2: FighterStats,
    isTraining: boolean,
    arena: ArenaDefinition = NEON_09,
    cpuDifficulty: AIDifficulty | null = null,
    arcadeStageTitle: string | null = null,
    onArcadeNext?: (scoreDelta: number) => void
  ): void {
    this.switchScene(
      new MatchScene(
        this.canvas,
        p1,
        p2,
        isTraining,
        () => {
          if (arcadeStageTitle) {
            this.goToModeSelect();
          } else {
            this.goToCharacterSelect(isTraining, cpuDifficulty);
          }
        },
        arena,
        cpuDifficulty,
        arcadeStageTitle,
        onArcadeNext
      )
    );
  }

  public goToSettings(): void {
    this.switchScene(
      new SettingsScene(() => {
        this.goToModeSelect();
      })
    );
  }
}
