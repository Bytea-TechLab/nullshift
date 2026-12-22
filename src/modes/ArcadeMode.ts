import { AttackType, FighterStats } from '../combat/Types';
import { ROSTER, VANTA_STATS } from '../characters/roster';
import { AETHER_CORE, ArenaDefinition, NEON_09, NULL_SINGULARITY, VOID_CITADEL } from '../arenas/neon09';
import { AIDifficulty } from '../ai/CPUFighterAI';

export interface ArcadeStage {
  stageNumber: number;
  title: string;
  opponent: FighterStats;
  arena: ArenaDefinition;
  difficulty: AIDifficulty;
  isBoss: boolean;
}

export const BOSS_NULL_OMEGA: FighterStats = {
  ...VANTA_STATS,
  id: 'null_omega',
  name: 'NULL//OMEGA',
  title: 'Soberano da Singularidade',
  passiveName: 'PROTOCOLO SINGULARIDADE',
  passiveDesc: 'Núcleo corrompido com energia amplificada e golpes dimensionais.',
  maxHealth: 1320,
  walkSpeed: 4.1,
  weight: 1.15,
  primaryColor: '#12030c',
  secondaryColor: '#360a24',
  energyColor: '#ff0055',
  silhouetteType: 'swordsman',
  moves: {
    ...VANTA_STATS.moves,
    special: {
      ...VANTA_STATS.moves.special,
      id: 'omega_special',
      name: 'Fenda do Abismo',
      damage: 235,
      energyCost: 35,
      hitbox: { x: 26, y: -52, width: 76, height: 38 }
    },
    ultimate: {
      id: 'vanta_ultimate',
      name: 'COLAPSO NULL//OMEGA',
      type: AttackType.ULTIMATE,
      startupTicks: 12,
      activeTicks: 15,
      recoveryTicks: 22,
      damage: 365,
      energyGain: 0,
      energyCost: 100,
      hitstunTicks: 46,
      blockstunTicks: 28,
      knockbackX: 15.0,
      knockbackY: -8.0,
      hitbox: { x: 10, y: -66, width: 135, height: 64 },
      lungeSpeed: 12.5,
      isUltimate: true,
      sfx: 'plasma_surge'
    }
  }
};

export function buildArcadeLadder(playerStats: FighterStats): ArcadeStage[] {
  const rivals = ROSTER.filter((f) => f.id !== playerStats.id);
  return [
    {
      stageNumber: 1,
      title: 'ESTÁGIO 1 // CONTENÇÃO ORBITAL',
      opponent: rivals[0],
      arena: NEON_09,
      difficulty: 'easy',
      isBoss: false
    },
    {
      stageNumber: 2,
      title: 'ESTÁGIO 2 // NÚCLEO DE PRESSÃO',
      opponent: rivals[1],
      arena: AETHER_CORE,
      difficulty: 'normal',
      isBoss: false
    },
    {
      stageNumber: 3,
      title: 'ESTÁGIO 3 // TORRE DA TEMPESTADE',
      opponent: rivals[2],
      arena: VOID_CITADEL,
      difficulty: 'normal',
      isBoss: false
    },
    {
      stageNumber: 4,
      title: 'CHEFE FINAL // NULL SINGULARITY',
      opponent: BOSS_NULL_OMEGA,
      arena: NULL_SINGULARITY,
      difficulty: 'hard',
      isBoss: true
    }
  ];
}

export const CHARACTER_ENDINGS: Record<string, { headline: string; lines: string[] }> = {
  vanta: {
    headline: 'HORIZONTE LIBERTADO',
    lines: [
      'Com um único corte de plasma, VANTA partiu o núcleo de NULL//OMEGA.',
      'Os protocolos orbitais de NEON-09 voltaram ao controle humano.',
      'A lâmina se apaga, mas o duelista segue vigiando as fendas do espaço.'
    ]
  },
  bastion: {
    headline: 'A MURALHA INQUEBRÁVEL',
    lines: [
      'Nem mesmo a gravidade corrompida da Singularidade dobrou BASTION.',
      'O colosso selou o reator de AETHER CORE com um impacto tectônico final.',
      'Enquanto o titã permanecer de pé, nenhuma anomalia atravessará o setor.'
    ]
  },
  phase: {
    headline: 'ECOS ENTRE DIMENSÕES',
    lines: [
      'PHASE desapareceu no colapso da fenda e retornou com o núcleo desativado.',
      'Sem deixar rastros nos sensores, ela devolveu o silêncio à Void Citadel.',
      'Para o espectro dimensional, a realidade agora obedece às suas próprias regras.'
    ]
  },
  zero: {
    headline: 'PRECISÃO ABSOLUTA',
    lines: [
      'Um disparo cirúrgico do Protocolo Ômega encerrou a anomalia em milissegundos.',
      'ZERO registrou a telemetria final da Singularidade e encerrou o contrato.',
      'O alvo foi neutralizado. Próxima coordenada quântica já está na mira.'
    ]
  }
};
