// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
export class SoundSystem {
  private ctx: AudioContext | null = null;
  private masterBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  public masterVolume: number = 0.7;
  public sfxVolume: number = 0.8;
  public musicVolume: number = 0.45;
  public uiVolume: number = 0.75;
  public isMuted: boolean = false;

  private isMusicPlaying: boolean = false;
  private musicInterval: number | null = null;
  private musicStep: number = 0;
  private noiseBuffer: AudioBuffer | null = null;
  public musicIntensity: 0 | 1 | 2 = 0; // 0 = menu, 1 = combat, 2 = climax
  public musicTheme: 'menu' | 'orbital' | 'reactor' | 'citadel' | 'singularity' | 'victory' = 'menu';

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  public init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

        this.masterBus = this.ctx.createGain();
        this.masterBus.gain.setValueAtTime(1.0, this.ctx.currentTime);
        this.masterBus.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);

        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.setValueAtTime(1.0, this.ctx.currentTime);
        this.musicBus.connect(this.masterBus);

        this.generateNoiseBuffer();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private generateNoiseBuffer(): void {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  public setMute(muted: boolean): void {
    this.isMuted = muted;
    if (muted && this.musicInterval) {
      this.stopMusic();
    } else if (!muted && !this.isMusicPlaying) {
      this.startMusic();
    }
  }

  public duckMusic(durationSec: number = 0.65): void {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, t);
    this.musicBus.gain.linearRampToValueAtTime(0.22, t + 0.05);
    this.musicBus.gain.linearRampToValueAtTime(1.0, t + Math.max(0.2, durationSec));
  }

  public playSfx(name: string, comboHits: number = 0): void {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    const isUi = name.startsWith('menu_') || name.startsWith('ui_') || name === 'round_tick';
    const busVol = isUi ? this.uiVolume : this.sfxVolume;
    const effectiveVol = this.masterVolume * busVol;
    // Slight organic pitch variation + subtle upward combo pitch lift
    const pitchMult = (0.96 + Math.random() * 0.08) * (1 + Math.min(6, comboHits) * 0.025);
    gain.gain.setValueAtTime(effectiveVol, t);
    gain.connect(this.masterBus || this.ctx.destination);

    switch (name) {
      case 'wall_impact': {
        // High-energy forcefield wall crash
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(480, t);
        osc1.frequency.exponentialRampToValueAtTime(60, t + 0.28);
        osc2.frequency.setValueAtTime(90, t);
        osc2.frequency.exponentialRampToValueAtTime(25, t + 0.35);

        gain.gain.setValueAtTime(effectiveVol * 1.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.28);
        osc2.stop(t + 0.35);

        this.playNoiseTransient(t, 0.16, 2400, effectiveVol * 0.95);
        break;
      }

      case 'hydraulic_piston': {
        // Pressurized steam and hydraulic piston release
        this.playNoiseTransient(t, 0.14, 1800, effectiveVol * 0.7);
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.16);
        gain.gain.setValueAtTime(effectiveVol * 0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.16);
        break;
      }

      case 'blade_hum': {
        // High frequency plasma ignition and resonance
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(680, t);
        osc.frequency.linearRampToValueAtTime(920, t + 0.08);
        osc.frequency.exponentialRampToValueAtTime(320, t + 0.2);
        gain.gain.setValueAtTime(effectiveVol * 0.45, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.2);
        break;
      }

      case 'dimensional_shift': {
        // Warping phase sound
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, t);
        osc.frequency.exponentialRampToValueAtTime(300, t + 0.18);
        gain.gain.setValueAtTime(effectiveVol * 0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.18);
        this.playNoiseTransient(t, 0.08, 4000, effectiveVol * 0.3);
        break;
      }

      case 'railgun_discharge': {
        // Electromagnetic projectile shot
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(1800, t);
        osc1.frequency.exponentialRampToValueAtTime(120, t + 0.15);
        osc2.frequency.setValueAtTime(220, t);
        osc2.frequency.exponentialRampToValueAtTime(45, t + 0.22);
        gain.gain.setValueAtTime(effectiveVol * 1.0, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.15);
        osc2.stop(t + 0.22);
        this.playNoiseTransient(t, 0.1, 5500, effectiveVol * 0.7);
        break;
      }

      case 'round_win': {
        // Victorious electronic chime sequence
        [440, 554.37, 659.25, 880].forEach((freq, idx) => {
          if (!this.ctx) return;
          const noteTime = t + idx * 0.08;
          const osc = this.ctx.createOscillator();
          const noteGain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, noteTime);
          noteGain.gain.setValueAtTime(effectiveVol * 0.5, noteTime);
          noteGain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.25);
          osc.connect(noteGain);
          noteGain.connect(this.ctx.destination);
          osc.start(noteTime);
          osc.stop(noteTime + 0.25);
        });
        break;
      }

      case 'sword_light': {
        // High-velocity plasma blade slice with laser hiss
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(950, t);
        osc.frequency.exponentialRampToValueAtTime(180, t + 0.09);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, t);
        filter.Q.setValueAtTime(3.5, t);

        gain.gain.setValueAtTime(effectiveVol * 0.75, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

        osc.connect(filter);
        filter.connect(gain);
        osc.start(t);
        osc.stop(t + 0.09);

        // Add subtle slice noise transient
        this.playNoiseTransient(t, 0.04, 3000, effectiveVol * 0.4);
        break;
      }

      case 'sword_heavy': {
        // Heavy cleaving plasma swing with deep resonance
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        sub.type = 'sine';

        osc.frequency.setValueAtTime(540, t);
        osc.frequency.exponentialRampToValueAtTime(80, t + 0.22);
        sub.frequency.setValueAtTime(140, t);
        sub.frequency.exponentialRampToValueAtTime(35, t + 0.22);

        gain.gain.setValueAtTime(effectiveVol * 0.95, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

        osc.connect(gain);
        sub.connect(gain);
        osc.start(t);
        sub.start(t);
        osc.stop(t + 0.22);
        sub.stop(t + 0.22);

        this.playNoiseTransient(t, 0.08, 1800, effectiveVol * 0.6);
        break;
      }

      case 'heavy_punch': {
        // Brutal hydraulic mechanical impact with low-end thunder
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(32, t + 0.24);

        gain.gain.setValueAtTime(effectiveVol * 1.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.24);

        this.playNoiseTransient(t, 0.12, 800, effectiveVol * 0.85);
        break;
      }

      case 'slam_heavy': {
        // Catastrophic ground impact with subterranean shockwave
        const osc = this.ctx.createOscillator();
        const rumble = this.ctx.createOscillator();
        osc.type = 'square';
        rumble.type = 'sine';

        osc.frequency.setValueAtTime(120, t);
        osc.frequency.exponentialRampToValueAtTime(25, t + 0.35);
        rumble.frequency.setValueAtTime(65, t);
        rumble.frequency.exponentialRampToValueAtTime(18, t + 0.45);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, t);

        gain.gain.setValueAtTime(effectiveVol * 1.25, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

        osc.connect(filter);
        rumble.connect(filter);
        filter.connect(gain);

        osc.start(t);
        rumble.start(t);
        osc.stop(t + 0.35);
        rumble.stop(t + 0.45);

        this.playNoiseTransient(t, 0.18, 500, effectiveVol * 1.0);
        break;
      }

      case 'parry_deflect': {
        // Crystal-harmonic deflection chime with electric burst
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const osc3 = this.ctx.createOscillator();

        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc3.type = 'sawtooth';

        osc1.frequency.setValueAtTime(1560, t);
        osc1.frequency.exponentialRampToValueAtTime(2400, t + 0.3);
        osc2.frequency.setValueAtTime(3120, t);
        osc2.frequency.exponentialRampToValueAtTime(3900, t + 0.3);
        osc3.frequency.setValueAtTime(4680, t);
        osc3.frequency.exponentialRampToValueAtTime(5200, t + 0.18);

        gain.gain.setValueAtTime(effectiveVol * 1.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

        osc1.connect(gain);
        osc2.connect(gain);
        osc3.connect(gain);

        osc1.start(t);
        osc2.start(t);
        osc3.start(t);
        osc1.stop(t + 0.3);
        osc2.stop(t + 0.3);
        osc3.stop(t + 0.18);

        this.playNoiseTransient(t, 0.05, 6000, effectiveVol * 0.7);
        break;
      }

      case 'block_impact': {
        // Cybernetic force-barrier pulse
        const osc = this.ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(75, t + 0.12);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(600, t);

        gain.gain.setValueAtTime(effectiveVol * 0.65, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

        osc.connect(filter);
        filter.connect(gain);
        osc.start(t);
        osc.stop(t + 0.12);
        break;
      }

      case 'clash': {
        // Weapon clash ping
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(2100, t);
        osc1.frequency.exponentialRampToValueAtTime(800, t + 0.15);
        osc2.frequency.setValueAtTime(1250, t);
        osc2.frequency.exponentialRampToValueAtTime(450, t + 0.2);

        gain.gain.setValueAtTime(effectiveVol * 1.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.15);
        osc2.stop(t + 0.2);
        this.playNoiseTransient(t, 0.06, 4500, effectiveVol * 0.6);
        break;
      }

      case 'plasma_surge':
      case 'gravity_nova':
      case 'blaster_cannon': {
        // Super/Special energy release
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        sub.type = 'triangle';

        osc.frequency.setValueAtTime(180, t);
        osc.frequency.linearRampToValueAtTime(880, t + 0.16);
        osc.frequency.exponentialRampToValueAtTime(35, t + 0.48);

        sub.frequency.setValueAtTime(90, t);
        sub.frequency.exponentialRampToValueAtTime(28, t + 0.5);

        gain.gain.setValueAtTime(effectiveVol * 1.15, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

        osc.connect(gain);
        sub.connect(gain);
        osc.start(t);
        sub.start(t);
        osc.stop(t + 0.48);
        sub.stop(t + 0.5);

        this.playNoiseTransient(t, 0.2, 1200, effectiveVol * 0.9);
        break;
      }

      case 'blaster_shot':
      case 'blaster_heavy': {
        // High-energy particle discharge
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1350, t);
        osc.frequency.exponentialRampToValueAtTime(160, t + 0.14);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2200, t);

        gain.gain.setValueAtTime(effectiveVol * 0.8, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        osc.connect(filter);
        filter.connect(gain);
        osc.start(t);
        osc.stop(t + 0.14);

        this.playNoiseTransient(t, 0.05, 5000, effectiveVol * 0.5);
        break;
      }

      case 'burst_shockwave': {
        // Kinetic rupture shockwave blast
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(70, t);
        osc.frequency.linearRampToValueAtTime(460, t + 0.1);
        osc.frequency.exponentialRampToValueAtTime(25, t + 0.55);

        gain.gain.setValueAtTime(effectiveVol * 1.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.55);

        this.playNoiseTransient(t, 0.22, 900, effectiveVol * 1.0);
        break;
      }

      case 'dash': {
        // Quick compressed thruster burst
        this.playNoiseTransient(t, 0.09, 1600, effectiveVol * 0.45);
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(90, t + 0.09);
        gain.gain.setValueAtTime(effectiveVol * 0.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.09);
        break;
      }

      case 'jump': {
        // Hydraulic leap whoosh
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(340, t + 0.08);
        gain.gain.setValueAtTime(effectiveVol * 0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.08);
        break;
      }

      case 'land': {
        // Heavy metal boot floor contact
        this.playNoiseTransient(t, 0.06, 700, effectiveVol * 0.4);
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, t);
        osc.frequency.exponentialRampToValueAtTime(45, t + 0.08);
        gain.gain.setValueAtTime(effectiveVol * 0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.08);
        break;
      }

      case 'announcer_fight': {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(260, t);
        osc1.frequency.linearRampToValueAtTime(560, t + 0.28);
        osc2.frequency.setValueAtTime(130, t);
        osc2.frequency.linearRampToValueAtTime(280, t + 0.28);

        gain.gain.setValueAtTime(effectiveVol * 0.85, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.35);
        osc2.stop(t + 0.35);
        break;
      }

      case 'ko_impact': {
        this.duckMusic(1.1);
        // Dramatic low frequency blowout
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(18, t + 0.7);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, t);

        gain.gain.setValueAtTime(effectiveVol * 1.45, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

        osc.connect(filter);
        filter.connect(gain);
        osc.start(t);
        osc.stop(t + 0.7);

        this.playNoiseTransient(t, 0.35, 450, effectiveVol * 1.1);
        break;
      }

      case 'super_flash': {
        this.duckMusic(0.85);
        // Iconic dramatic time-freeze bass drop + crystalline overdrive chime
        const sub = this.ctx.createOscillator();
        const chime = this.ctx.createOscillator();
        sub.type = 'sine';
        chime.type = 'triangle';

        sub.frequency.setValueAtTime(190, t);
        sub.frequency.exponentialRampToValueAtTime(24, t + 0.55);

        chime.frequency.setValueAtTime(880, t);
        chime.frequency.exponentialRampToValueAtTime(1760, t + 0.14);
        chime.frequency.exponentialRampToValueAtTime(1320, t + 0.45);

        gain.gain.setValueAtTime(effectiveVol * 1.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

        sub.connect(gain);
        chime.connect(gain);
        sub.start(t);
        chime.start(t);
        sub.stop(t + 0.55);
        chime.stop(t + 0.45);

        this.playNoiseTransient(t, 0.14, 3800, effectiveVol * 0.75);
        break;
      }

      case 'armor_absorb': {
        // Heavy titanium super-armor clank
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'square';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(420, t);
        osc1.frequency.exponentialRampToValueAtTime(140, t + 0.16);
        osc2.frequency.setValueAtTime(1180, t);
        osc2.frequency.exponentialRampToValueAtTime(620, t + 0.12);

        gain.gain.setValueAtTime(effectiveVol * 1.0, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.16);
        osc2.stop(t + 0.12);
        this.playNoiseTransient(t, 0.05, 2200, effectiveVol * 0.6);
        break;
      }

      case 'combo_rank_up': {
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, t);
        osc.frequency.setValueAtTime(990, t + 0.05);
        gain.gain.setValueAtTime(effectiveVol * 0.45, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.16);
        break;
      }

      case 'whoosh_light':
      case 'whoosh_heavy': {
        const isHeavy = name === 'whoosh_heavy';
        this.playNoiseTransient(t, isHeavy ? 0.14 : 0.08, isHeavy ? 950 : 2200, effectiveVol * (isHeavy ? 0.45 : 0.28));
        break;
      }

      case 'throw_grab': {
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220 * pitchMult, t);
        osc.frequency.exponentialRampToValueAtTime(65, t + 0.14);
        gain.gain.setValueAtTime(effectiveVol * 0.9, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.15);
        this.playNoiseTransient(t, 0.07, 1500, effectiveVol * 0.55);
        break;
      }

      case 'throw_tech': {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(1100, t);
        osc1.frequency.exponentialRampToValueAtTime(1650, t + 0.16);
        osc2.frequency.setValueAtTime(550, t);
        osc2.frequency.exponentialRampToValueAtTime(825, t + 0.16);
        gain.gain.setValueAtTime(effectiveVol * 1.0, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.18);
        osc2.stop(t + 0.18);
        break;
      }

      case 'punish_impact': {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(640 * pitchMult, t);
        osc.frequency.exponentialRampToValueAtTime(90, t + 0.18);
        gain.gain.setValueAtTime(effectiveVol * 1.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.19);
        this.playNoiseTransient(t, 0.08, 3200, effectiveVol * 0.65);
        break;
      }

      case 'ui_back': {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, t);
        osc.frequency.exponentialRampToValueAtTime(240, t + 0.08);
        gain.gain.setValueAtTime(effectiveVol * 0.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.09);
        break;
      }

      case 'menu_select': {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.setValueAtTime(1040, t + 0.04);

        gain.gain.setValueAtTime(effectiveVol * 0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      }
    }
  }

  private playNoiseTransient(startTime: number, duration: number, filterFreq: number, volume: number): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterBus || this.ctx.destination);

    noiseSource.start(startTime);
    noiseSource.stop(startTime + duration);
  }

  /**
   * Procedural Cyberpunk Synthwave BGM Loop with Bass Arp & Sub Kick
   */
  public startMusic(): void {
    if (this.isMusicPlaying || this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    this.isMusicPlaying = true;
    const themeScales: Record<string, { bass: number[]; lead: number[] }> = {
      menu: {
        bass: [55, 55, 65.4, 65.4, 49, 49, 58.27, 58.27],
        lead: [220, 261.6, 330, 261.6, 196, 246.9, 293.6, 330]
      },
      orbital: {
        bass: [55, 55, 65.4, 65.4, 49, 49, 58.27, 58.27],
        lead: [220, 330, 261.6, 392, 330, 440, 392, 523.25]
      },
      reactor: {
        bass: [43.65, 43.65, 49, 51.9, 43.65, 43.65, 58.27, 49],
        lead: [174.6, 207.6, 233.1, 261.6, 174.6, 233.1, 261.6, 311.1]
      },
      citadel: {
        bass: [61.74, 61.74, 73.42, 65.4, 55, 55, 69.3, 61.74],
        lead: [246.9, 293.6, 370, 329.6, 220, 277.2, 370, 440]
      },
      singularity: {
        // Boss Theme: Phrygian dominant dark synthwave tension!
        bass: [46.25, 49, 46.25, 55, 46.25, 61.74, 55, 49],
        lead: [277.2, 293.6, 370, 392, 466.2, 392, 370, 293.6]
      },
      victory: {
        bass: [65.4, 65.4, 73.42, 73.42, 82.41, 82.41, 98, 98],
        lead: [261.6, 329.6, 392, 523.25, 392, 440, 523.25, 659.25]
      }
    };

    this.musicInterval = window.setInterval(() => {
      if (!this.ctx || this.isMuted || !this.isMusicPlaying) return;
      const t = this.ctx.currentTime;
      const step = this.musicStep % 8;
      this.musicStep++;
      const scale = themeScales[this.musicTheme] || themeScales.orbital;
      const bassNotes = scale.bass;
      const leadNotes = scale.lead;

      const musicVol = this.masterVolume * this.musicVolume;
      const intensity = this.musicIntensity;

      // Punchy analog kick on beats 0 and 4 (plus syncopated beat 6 in climax!)
      if (step === 0 || step === 4 || (intensity >= 2 && step === 6)) {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(intensity >= 2 ? 128 : 110, t);
        kickOsc.frequency.exponentialRampToValueAtTime(30, t + 0.11);

        kickGain.gain.setValueAtTime(musicVol * (intensity === 0 ? 0.2 : 0.36), t);
        kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

        kickOsc.connect(kickGain);
        kickGain.connect(this.musicBus || this.ctx.destination);
        kickOsc.start(t);
        kickOsc.stop(t + 0.12);
      }

      // Snare noise crack on beats 2 and 6 (active in combat & climax)
      if (intensity >= 1 && (step === 2 || step === 6)) {
        this.playNoiseTransient(t, 0.08, intensity >= 2 ? 2800 : 2200, musicVol * 0.18);
      }

      // Climax double-time hi-hat
      if (intensity >= 2) {
        this.playNoiseTransient(t, 0.03, 6500, musicVol * 0.07);
      }

      // Driving Bass synth pulse
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassNotes[step], t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(intensity === 0 ? 340 : (intensity === 1 ? 580 : 920), t);

      bassGain.gain.setValueAtTime(musicVol * (intensity === 0 ? 0.15 : 0.22), t);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      bassOsc.connect(filter);
      filter.connect(bassGain);
      bassGain.connect(this.musicBus || this.ctx.destination);
      bassOsc.start(t);
      bassOsc.stop(t + 0.18);

      // Hi-hat / synth lead pulse (more energetic in combat/climax)
      if (step % 2 === 1 || intensity >= 2) {
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        leadOsc.type = intensity >= 2 ? 'sawtooth' : 'triangle';
        const freqMult = intensity >= 2 && step % 2 === 0 ? 2 : 1;
        leadOsc.frequency.setValueAtTime(leadNotes[step] * freqMult, t);

        leadGain.gain.setValueAtTime(musicVol * (intensity === 0 ? 0.06 : 0.11), t);
        leadGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        leadOsc.connect(leadGain);
        leadGain.connect(this.musicBus || this.ctx.destination);
        leadOsc.start(t);
        leadOsc.stop(t + 0.14);
      }
    }, 180); // 166 BPM driving cyberpunk pace
  }

  public setMusicIntensity(level: 0 | 1 | 2): void {
    this.musicIntensity = level;
  }

  public setMusicTheme(theme: 'menu' | 'orbital' | 'reactor' | 'citadel' | 'singularity' | 'victory'): void {
    this.musicTheme = theme;
  }

  public stopMusic(): void {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.isMusicPlaying = false;
  }
}

export const soundSystem = new SoundSystem();
