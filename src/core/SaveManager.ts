export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_win', name: 'PRIMEIRA VITÓRIA', desc: 'Vença sua primeira partida em qualquer modo.' },
  { id: 'overdrive_master', name: 'SOBRECARGA LETAL', desc: 'Ative 3 Overdrives em combate.' },
  { id: 'parry_ace', name: 'REFLEXO PERFEITO', desc: 'Execute 5 Parries bem-sucedidos.' },
  { id: 'combo_s', name: 'COREOGRAFIA RANK S', desc: 'Alcance um combo de 5+ hits.' },
  { id: 'arcade_clear', name: 'DOMINADOR DO ARCADE', desc: 'Complete o Modo Arcade derrotando NULL//OMEGA.' },
  { id: 'all_fighters', name: 'MESTRE DO ELENCO', desc: 'Complete o Arcade com todos os 4 lutadores.' }
];

export interface SaveProfile {
  version: number;
  settings: {
    masterVolume: number;
    musicVolume: number;
    sfxVolume: number;
    uiVolume: number;
    isMuted: boolean;
    screenShakeEnabled: boolean;
    screenShakeIntensity: number;
    p1KeyOverrides?: Record<string, string>;
  };
  stats: {
    matchesPlayed: number;
    matchesWon: number;
    totalDamageDealt: number;
    highestCombo: number;
    totalParries: number;
    totalOverdrives: number;
    arcadeClears: number;
    bestArcadeScore: number;
  };
  clearedFighters: string[];
  unlockedAchievements: string[];
}

const STORAGE_KEY = 'nullshift_save_v3';

export class SaveManager {
  private profile: SaveProfile;

  constructor() {
    this.profile = this.load();
  }

  public getDefaultProfile(): SaveProfile {
    return {
      version: 3,
      settings: {
        masterVolume: 0.7,
        musicVolume: 0.45,
        sfxVolume: 0.8,
        uiVolume: 0.75,
        isMuted: false,
        screenShakeEnabled: true,
        screenShakeIntensity: 1.0,
        p1KeyOverrides: {}
      },
      stats: {
        matchesPlayed: 0,
        matchesWon: 0,
        totalDamageDealt: 0,
        highestCombo: 0,
        totalParries: 0,
        totalOverdrives: 0,
        arcadeClears: 0,
        bestArcadeScore: 0
      },
      clearedFighters: [],
      unlockedAchievements: []
    };
  }

  public load(): SaveProfile {
    const def = this.getDefaultProfile();
    if (typeof window === 'undefined' || !window.localStorage) {
      return def;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return def;
      }

      const rawSettings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
      const rawStats = parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {};

      const safeInt = (val: unknown, fallback: number): number =>
        typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.floor(val) : fallback;
      const safeVol = (val: unknown, fallback: number): number =>
        typeof val === 'number' && Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : fallback;
      const safeBool = (val: unknown, fallback: boolean): boolean =>
        typeof val === 'boolean' ? val : fallback;
      const safeStrArr = (val: unknown): string[] =>
        Array.isArray(val) ? Array.from(new Set(val.filter((x): x is string => typeof x === 'string' && x.length > 0))) : [];

      return {
        version: 3,
        settings: {
          masterVolume: safeVol(rawSettings.masterVolume, def.settings.masterVolume),
          musicVolume: safeVol(rawSettings.musicVolume, def.settings.musicVolume),
          sfxVolume: safeVol(rawSettings.sfxVolume, def.settings.sfxVolume),
          uiVolume: safeVol(rawSettings.uiVolume, def.settings.uiVolume),
          isMuted: safeBool(rawSettings.isMuted, def.settings.isMuted),
          screenShakeEnabled: safeBool(rawSettings.screenShakeEnabled, def.settings.screenShakeEnabled),
          screenShakeIntensity: safeVol(rawSettings.screenShakeIntensity, def.settings.screenShakeIntensity),
          p1KeyOverrides:
            rawSettings.p1KeyOverrides && typeof rawSettings.p1KeyOverrides === 'object' && !Array.isArray(rawSettings.p1KeyOverrides)
              ? rawSettings.p1KeyOverrides
              : {}
        },
        stats: {
          matchesPlayed: safeInt(rawStats.matchesPlayed, 0),
          matchesWon: safeInt(rawStats.matchesWon, 0),
          totalDamageDealt: safeInt(rawStats.totalDamageDealt, 0),
          highestCombo: safeInt(rawStats.highestCombo, 0),
          totalParries: safeInt(rawStats.totalParries, 0),
          totalOverdrives: safeInt(rawStats.totalOverdrives, 0),
          arcadeClears: safeInt(rawStats.arcadeClears, 0),
          bestArcadeScore: safeInt(rawStats.bestArcadeScore, 0)
        },
        clearedFighters: safeStrArr(parsed.clearedFighters),
        unlockedAchievements: safeStrArr(parsed.unlockedAchievements)
      };
    } catch {
      return def;
    }
  }

  public save(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
    } catch {
      // Storage quota or restricted environment — fail gracefully
    }
  }

  public getProfile(): SaveProfile {
    return this.profile;
  }

  public updateSettings(partial: Partial<SaveProfile['settings']>): void {
    this.profile.settings = { ...this.profile.settings, ...partial };
    this.save();
  }

  public recordMatchResult(data: {
    won: boolean;
    damageDealt: number;
    maxCombo: number;
    parries: number;
    overdrives: number;
  }): string[] {
    this.profile.stats.matchesPlayed++;
    if (data.won) this.profile.stats.matchesWon++;
    this.profile.stats.totalDamageDealt += Math.max(0, Math.round(data.damageDealt));
    this.profile.stats.highestCombo = Math.max(this.profile.stats.highestCombo, data.maxCombo);
    this.profile.stats.totalParries += data.parries;
    this.profile.stats.totalOverdrives += data.overdrives;

    const newlyUnlocked = this.evaluateAchievements();
    this.save();
    return newlyUnlocked;
  }

  public recordArcadeClear(fighterId: string, score: number): string[] {
    this.profile.stats.arcadeClears++;
    this.profile.stats.bestArcadeScore = Math.max(this.profile.stats.bestArcadeScore, score);
    if (!this.profile.clearedFighters.includes(fighterId)) {
      this.profile.clearedFighters.push(fighterId);
    }
    const newlyUnlocked = this.evaluateAchievements();
    this.save();
    return newlyUnlocked;
  }

  private unlock(id: string, list: string[]): void {
    if (!this.profile.unlockedAchievements.includes(id)) {
      this.profile.unlockedAchievements.push(id);
      list.push(id);
    }
  }

  private evaluateAchievements(): string[] {
    const newly: string[] = [];
    const s = this.profile.stats;
    if (s.matchesWon >= 1) this.unlock('first_win', newly);
    if (s.totalOverdrives >= 3) this.unlock('overdrive_master', newly);
    if (s.totalParries >= 5) this.unlock('parry_ace', newly);
    if (s.highestCombo >= 5) this.unlock('combo_s', newly);
    if (s.arcadeClears >= 1) this.unlock('arcade_clear', newly);
    if (this.profile.clearedFighters.length >= 4) this.unlock('all_fighters', newly);
    return newly;
  }

  public resetAll(): void {
    this.profile = this.getDefaultProfile();
    this.save();
  }
}

export const saveManager = new SaveManager();
