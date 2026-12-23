export interface FighterMove {
  label: string;
  name: string;
  startup: string;
  damage: number;
  note: string;
}

export interface FighterProfile {
  id: 'vanta' | 'bastion' | 'phase' | 'zero' | 'omega';
  code: string;
  name: string;
  title: string;
  archetype: string;
  accent: string;
  secondary: string;
  maxHealth: number;
  walkSpeed: number;
  weight: number;
  stats: {
    power: number;    // 0-100
    speed: number;    // 0-100
    range: number;    // 0-100
    defense: number;  // 0-100
  };
  passiveName: string;
  passiveDesc: string;
  description: string;
  signatureMoves: FighterMove[];
  overdrive: {
    name: string;
    damage: number;
    description: string;
  };
  conceptImageSrc?: string;
  conceptCropPosition: string;
  isBoss?: boolean;
}

export interface ArenaProfile {
  id: string;
  code: string;
  name: string;
  theme: string;
  description: string;
  accent: string;
  secondaryAccent: string;
  skyTop: string;
  skyBottom: string;
}

export interface GameModeProfile {
  id: string;
  code: string;
  name: string;
  tag: string;
  description: string;
  highlights: string[];
}

export interface ShowcaseItem {
  id: string;
  title: string;
  category: 'combat' | 'hud' | 'art';
  caption: string;
  src: string;
  aspect: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  status: string;
  highlights: string[];
}

export const PROJECT_META = {
  name: 'NULL//SHIFT',
  version: '4.0.0',
  lastUpdated: '22 Dez 2026',
  license: 'MIT',
  studio: 'Bytea TechLab',
  author: 'Mateus Mendes',
  studioUrl: 'https://byteatechlab.com.br',
  studioGithubUrl: 'https://github.com/Bytea-TechLab',
  repoUrl: 'https://github.com/Bytea-TechLab/nullshift',
  releasesUrl: 'https://github.com/Bytea-TechLab/nullshift/releases',
  downloadWinSetupUrl:
    'https://github.com/Bytea-TechLab/nullshift/releases/download/v4.0.0/NULL-SHIFT-v4.0.0-windows-setup.exe',
  downloadWinPortableUrl:
    'https://github.com/Bytea-TechLab/nullshift/releases/download/v4.0.0/NULL-SHIFT-v4.0.0-windows-portable.exe',
  downloadLinuxUrl:
    'https://github.com/Bytea-TechLab/nullshift/releases/download/v4.0.0/NULL-SHIFT-v4.0.0-linux.AppImage',
  downloadWebZipUrl:
    'https://github.com/Bytea-TechLab/nullshift/releases/download/v4.0.0/NULL-SHIFT-v4.0.0-web.zip',
  downloadSha256Url:
    'https://github.com/Bytea-TechLab/nullshift/releases/download/v4.0.0/SHA256SUMS.txt',
  changelogUrl: 'https://github.com/Bytea-TechLab/nullshift/blob/main/CHANGELOG.md',
  issuesUrl: 'https://github.com/Bytea-TechLab/nullshift/issues',
  tickRate: '60 Hz Determinístico',
  automatedTests: '106 Testes Vitest',
  webBundleSize: '221 KB (57,5 KB ZIP)',
  windowsSetupSize: '115,9 MB',
  windowsPortableSize: '105,5 MB'
} as const;

export const FIGHTERS: FighterProfile[] = [
  {
    id: 'vanta',
    code: 'UNIT-01 // PLASMA',
    name: 'VANTA',
    title: 'Duelista de Plasma',
    archetype: 'RUSHDOWN / EQUILIBRADO',
    accent: '#00e5ff',
    secondary: '#1d2a44',
    maxHealth: 1000,
    walkSpeed: 3.8,
    weight: 1.0,
    stats: { power: 78, speed: 84, range: 74, defense: 70 },
    passiveName: 'MOMENTUM DE PLASMA',
    passiveDesc: 'Avanço cinético em golpes pesados e +20% de geração de energia em combos variados.',
    description:
      'Combatente de precisão equipado com katana de plasma de alta frequência. Domina a curta e média distância com cancelamentos fluidos, pressão contínua e launchers que convertem em combos aéreos letais.',
    signatureMoves: [
      { label: 'LEVE', name: 'Golpe Elétrico', startup: '5f', damage: 55, note: 'Cancelável em Pesado, Launcher ou Especial' },
      { label: 'PESADO', name: 'Fenda de Plasma', startup: '11f', damage: 130, note: 'Avanço cinético para estender pressão' },
      { label: 'LAUNCHER', name: 'Ascensão de Plasma', startup: '9f', damage: 115, note: 'Jump-cancel no acerto para combo aéreo' },
      { label: 'ESPECIAL', name: 'Avanço de Fótons', startup: '14f', damage: 210, note: 'Investida de alta velocidade (35 Energia)' }
    ],
    overdrive: {
      name: 'CORTE SINGULARIDADE',
      damage: 340,
      description: 'Investida fulminante de plasma que atravessa a arena em alta velocidade e finaliza com impacto cinético devastador.'
    },
    conceptCropPosition: '15% 22%'
  },
  {
    id: 'bastion',
    code: 'UNIT-02 // GRAVITY',
    name: 'BASTION',
    title: 'Colosso Gravitacional',
    archetype: 'HEAVY / SUPER-ARMADURA',
    accent: '#ffaa00',
    secondary: '#3a2e1d',
    maxHealth: 1200,
    walkSpeed: 2.7,
    weight: 1.45,
    stats: { power: 98, speed: 52, range: 78, defense: 96 },
    passiveName: 'BLINDAGEM TITÃ',
    passiveDesc: 'Super-armadura absorve 1 golpe durante Pesados, Especiais e Overdrive.',
    description:
      'Blindado com exoesqueleto gravitacional de alta massa. Transforma trocas francas a seu favor absorvendo contra-ataques com Super-Armadura e punindo qualquer erro de posicionamento com dano massivo.',
    signatureMoves: [
      { label: 'LEVE', name: 'Impacto Sísmico', startup: '7f', damage: 75, note: 'Maior dano base entre golpes leves' },
      { label: 'PESADO', name: 'Quebra-Defesa', startup: '16f', damage: 185, note: 'Super-Armadura ativa + alto dano de guarda' },
      { label: 'LAUNCHER', name: 'Ruptura Tectônica', startup: '13f', damage: 155, note: 'Onda de choque com lançamento vertical' },
      { label: 'ESPECIAL', name: 'Pulso de Gravidade', startup: '18f', damage: 260, note: 'Super-Armadura + grande área de impacto (40 Energia)' }
    ],
    overdrive: {
      name: 'COLAPSO GRAVITACIONAL',
      damage: 390,
      description: 'Detonação gravitacional com Super-Armadura que esmaga a defesa adversária em ampla área ao redor do colosso.'
    },
    conceptCropPosition: '40% 20%'
  },
  {
    id: 'phase',
    code: 'UNIT-03 // VOID',
    name: 'PHASE',
    title: 'Espectro Dimensional',
    archetype: 'ASSASSINO / MOBILIDADE',
    accent: '#c300ff',
    secondary: '#281738',
    maxHealth: 900,
    walkSpeed: 4.6,
    weight: 0.85,
    stats: { power: 72, speed: 98, range: 68, defense: 58 },
    passiveName: 'SALTO FASEADO',
    passiveDesc: 'Esquiva com teleporte dimensional e duplo salto aéreo para pressão imprevisível.',
    description:
      'Operativa de infiltração capaz de dobrar o espaço ao seu redor. Sacrifica resistência em troca dos golpes mais rápidos do elenco (4 frames), reposicionamento instantâneo e mix-ups aéreos implacáveis.',
    signatureMoves: [
      { label: 'LEVE', name: 'Adaga Faseada', startup: '4f', damage: 42, note: 'Startup ultrarrápido de 4 frames' },
      { label: 'PESADO', name: 'Lacerador Espacial', startup: '9f', damage: 110, note: 'Avanço rápido com recuperação curta' },
      { label: 'AÉREO', name: 'Vórtice Dimensional', startup: '7f', damage: 125, note: 'Finalizador aéreo com queda forçada' },
      { label: 'ESPECIAL', name: 'Dança do Vazio', startup: '12f', damage: 190, note: 'Corte multi-frame em avanço acelerado (35 Energia)' }
    ],
    overdrive: {
      name: 'RUPTURA ESPACIAL',
      damage: 325,
      description: 'Colapso dimensional em 360 graus ao redor da arena que rasga o espaço e lança o alvo ao ar.'
    },
    conceptCropPosition: '64% 22%'
  },
  {
    id: 'zero',
    code: 'UNIT-04 // QUANTUM',
    name: 'ZERO',
    title: 'Artilheiro Quântico',
    archetype: 'ZONER / PRECISÃO',
    accent: '#00ff88',
    secondary: '#10252b',
    maxHealth: 950,
    walkSpeed: 3.4,
    weight: 0.95,
    stats: { power: 82, speed: 70, range: 98, defense: 68 },
    passiveName: 'SOBRECARGA QUÂNTICA',
    passiveDesc: 'Recuo tático em disparos pesados e +35% de dano perfurante contra bloqueio.',
    description:
      'Especialista em controle de espaço armado com canhão railgun quântico. Mantém adversários sob fogo constante com disparos de longo alcance, antiaéreos precisos e alto dano de chip contra bloqueios passivos.',
    signatureMoves: [
      { label: 'LEVE', name: 'Disparo Rápido', startup: '5f', damage: 48, note: 'Controle rápido de média distância' },
      { label: 'PESADO', name: 'Disparo de Fóton', startup: '13f', damage: 125, note: 'Recuo tático automático ao disparar' },
      { label: 'ANTIAÉREO', name: 'Disparo Antiaéreo', startup: '10f', damage: 120, note: 'Cobertura vertical contra aproximações aéreas' },
      { label: 'ESPECIAL', name: 'Canhão Nulo', startup: '16f', damage: 230, note: 'Feixe energético de longo alcance (40 Energia)' }
    ],
    overdrive: {
      name: 'PROTOCOLO ÔMEGA',
      damage: 360,
      description: 'Feixe quântico contínuo de alcance extremo que atravessa quase toda a largura da arena.'
    },
    conceptCropPosition: '86% 22%'
  },
  {
    id: 'omega',
    code: 'BOSS // ANOMALY',
    name: 'NULL//OMEGA',
    title: 'Entidade do Protocolo Ômega',
    archetype: 'CHEFE FINAL / 2 FASES',
    accent: '#ff0055',
    secondary: '#260818',
    maxHealth: 1350,
    walkSpeed: 3.9,
    weight: 1.2,
    stats: { power: 96, speed: 86, range: 90, defense: 92 },
    passiveName: 'TRANSIÇÃO DE FASE ÔMEGA',
    passiveDesc: 'IA tática de chefe em duas fases no estágio final do Modo Arcade.',
    description:
      'A anomalia central que aguarda no quarto estágio do Modo Arcade em NULL SINGULARITY. Na Fase 2 intensifica pressão, combina overheads, rasteiras e agarrões e exige leitura precisa de parry para ser derrotado.',
    signatureMoves: [
      { label: 'FASE 1', name: 'Pressão Sistemática', startup: '—', damage: 120, note: 'Controle de neutro e punição de recuperação' },
      { label: 'FASE 2', name: 'Sobrecarga Ômega', startup: '—', damage: 240, note: 'Agressividade elevada com mix-ups completos' }
    ],
    overdrive: {
      name: 'SINGULARIDADE TOTAL',
      damage: 380,
      description: 'Descarrega o núcleo da arena NULL SINGULARITY em um golpe de impacto cinematográfico.'
    },
    conceptImageSrc: './media/concept-art-null-omega.jpg',
    conceptCropPosition: '50% 20%',
    isBoss: true
  }
];

export const COMBAT_PILLARS = [
  {
    code: 'SYS-01',
    title: 'Triângulo de Defesa',
    accent: '#00e5ff',
    summary: 'Bloquear exige leitura real do oponente — defesa passiva nunca é invencível.',
    bullets: [
      'Bloqueio em pé e agachado com golpes HIGH, MID, LOW (rasteira) e OVERHEAD',
      'Agarrão (Throw) ignora bloqueio e possui janela de quebra (Throw Tech — 10 ticks)',
      'Barra de Guarda (Guard Gauge) que estoura em Guard Break sob pressão contínua'
    ]
  },
  {
    code: 'SYS-02',
    title: 'Parry de Precisão (6 Ticks)',
    accent: '#ff0055',
    summary: 'Alto risco, altíssima recompensa para quem lê o timing exato do impacto.',
    bullets: [
      'Janela configurável de 6 ticks (~100 ms) com dano zero (nem chip) no acerto perfeito',
      'Ganha energia instantânea e abre janela limpa para contra-ataque de punição',
      'Errar o timing gera recuperação vulnerável (whiff recovery), impedindo spam'
    ]
  },
  {
    code: 'SYS-03',
    title: 'Combos Terrestres & Aéreos',
    accent: '#c300ff',
    summary: 'Rotas criativas com cancelamentos reais e proteção anti-infinito determinística.',
    bullets: [
      'Light → Heavy → Special, Launchers com jump-cancel e finalizações aéreas (AERIAL_DOWN)',
      'Escalonamento progressivo de dano e limite de repetição para manter justiça competitiva',
      'Ruptura (Burst) e Overdrives de 100 Energia com câmera dinâmica e hitstop em escala'
    ]
  },
  {
    code: 'SYS-04',
    title: 'Game Feel & 60Hz Determinístico',
    accent: '#ffaa00',
    summary: 'Sensação de impacto imediata sem sacrificar precisão competitiva.',
    bullets: [
      'Simulação isolada a 60 ticks fixos, validada por 106 testes automatizados em Vitest',
      'Hitstop proporcional, screen shake direcional configurável e indicadores de Counter/Punish',
      'Síntese sonora multicamada via Web Audio API com trilha adaptativa de 3 camadas'
    ]
  }
];

export const GAME_MODES: GameModeProfile[] = [
  {
    id: 'arcade',
    code: 'MODE-01',
    name: 'Modo Arcade',
    tag: '4 ESTÁGIOS + CHEFE',
    description:
      'Enfrente 3 rivais progressivos e desafie o chefe final NULL//OMEGA em duas fases para desbloquear o epílogo exclusivo de cada lutador.',
    highlights: ['Progressão de dificuldade', 'Chefe NULL//OMEGA (Fase 1 & 2)', 'Epílogos desbloqueáveis e créditos finais']
  },
  {
    id: 'quick',
    code: 'MODE-02',
    name: 'Combate Rápido vs IA',
    tag: 'SINGLE PLAYER',
    description:
      'Partidas diretas contra a IA tática com múltiplos níveis de dificuldade, escolhendo livremente lutadores e arenas.',
    highlights: ['IA que usa rasteiras, overheads e agarrões', 'Seleção livre de arena', 'Ideal para aquecimento rápido']
  },
  {
    id: 'versus',
    code: 'MODE-03',
    name: 'Versus Local (1v1)',
    tag: '2 JOGADORES',
    description:
      'Duelo competitivo melhor de 3 rodadas no mesmo dispositivo, com suporte simultâneo a teclado (P1 + P2) e gamepads.',
    highlights: ['Suporte a 2 teclados/mapeamentos ou Gamepad API', 'Painel permanente de controles no PC', 'Zero latência de rede']
  },
  {
    id: 'training',
    code: 'MODE-04',
    name: 'Modo de Treino',
    tag: 'LABORATÓRIO',
    description:
      'Ambiente técnico para testar rotas de combo, launchers, janelas de cancelamento, hitboxes em tempo real e comportamento do manequim.',
    highlights: ['Visualização de hitboxes e hurtboxes', 'Contador de dano, hits e escalonamento', 'Reset instantâneo e energia recarregável']
  },
  {
    id: 'profile',
    code: 'MODE-05',
    name: 'Perfil, Conquistas & Finais',
    tag: 'PROGRESSÃO LOCAL',
    description:
      'Acompanhe estatísticas acumuladas de vitórias, maior combo registrado, troféus desbloqueados e reveja os epílogos do Arcade.',
    highlights: ['Persistência local segura', 'Galeria de finais por personagem', 'Configurações de áudio, controles e screen shake']
  }
];

export const ARENAS: ArenaProfile[] = [
  {
    id: 'neon09',
    code: 'SECTOR-01',
    name: 'NEON-09',
    theme: 'ORBITAL STATION',
    description: 'Estação orbital de processamento em baixa altitude, banhada por neon ciano e reflexos metálicos.',
    accent: '#00e5ff',
    secondaryAccent: '#ff0055',
    skyTop: '#02040a',
    skyBottom: '#081226'
  },
  {
    id: 'aether_core',
    code: 'SECTOR-02',
    name: 'AETHER CORE',
    theme: 'QUANTUM REACTOR',
    description: 'Reator quântico subterrâneo de alta pressão com iluminação âmbar incandescente e descargas térmicas.',
    accent: '#ffaa00',
    secondaryAccent: '#ff2244',
    skyTop: '#0d0406',
    skyBottom: '#210c0a'
  },
  {
    id: 'void_citadel',
    code: 'SECTOR-03',
    name: 'VOID CITADEL',
    theme: 'ELECTROMAGNETIC TOWER',
    description: 'Torre cibernética sob tempestade eletromagnética com contrastes em violeta intenso e esmeralda.',
    accent: '#c300ff',
    secondaryAccent: '#00ff88',
    skyTop: '#05030f',
    skyBottom: '#140a29'
  },
  {
    id: 'null_singularity',
    code: 'SECTOR-04',
    name: 'NULL SINGULARITY',
    theme: 'OMEGA NEXUS',
    description: 'Nexo espaço-temporal corrompido do Protocolo Ômega — palco do confronto final do Modo Arcade.',
    accent: '#ff0055',
    secondaryAccent: '#b400ff',
    skyTop: '#09020a',
    skyBottom: '#1c0519'
  }
];

export const SHOWCASE_GALLERY: ShowcaseItem[] = [
  {
    id: 'combat-desktop',
    title: 'Combate Técnico & Painel de Controles PC',
    category: 'combat',
    caption: 'Captura real em desktop mostrando lutadores articulados, leitura de distância e painel permanente de controles.',
    src: './media/screenshot-combat-desktop.png',
    aspect: '16/10'
  },
  {
    id: 'hud-v4',
    title: 'HUD v4.0 — Barra de Vida, Guarda & Overdrive',
    category: 'hud',
    caption: 'Interface renovada com perda atrasada de vida, energia com pulso em 50/100 e leitura instantânea de estado.',
    src: './media/screenshot-hud-v4.png',
    aspect: '16/10'
  },
  {
    id: 'roster-concept',
    title: 'Concept Art Oficial do Elenco',
    category: 'art',
    caption: 'Estudo visual oficial dos quatro lutadores jogáveis (VANTA, BASTION, PHASE e ZERO).',
    src: './media/concept-art-roster.jpg',
    aspect: '16/9'
  },
  {
    id: 'arena-action',
    title: 'Ação Multi-Viewport & Responsividade',
    category: 'combat',
    caption: 'Renderização fluida em alta nitidez validada em desktop e mobile, sem perda de legibilidade.',
    src: './media/screenshot-arena-action.png',
    aspect: '16/10'
  },
  {
    id: 'match-duel',
    title: 'Duelo de Precisão na Arena',
    category: 'combat',
    caption: 'Efeitos de impacto direcionais, hitstop e partículas sincronizadas aos frames ativos dos golpes.',
    src: './media/screenshot-match-duel.png',
    aspect: '16/10'
  },
  {
    id: 'og-banner',
    title: 'Identidade Visual Oficial NULL//SHIFT',
    category: 'art',
    caption: 'Key visual vetorial de compartilhamento Open Graph (1200×630) criada na paleta oficial do jogo.',
    src: './media/og-share.svg',
    aspect: '1200/630'
  }
];

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: 'v4.0.0',
    date: '22 Dez 2026',
    status: 'VERSÃO ATUAL',
    highlights: [
      'Triângulo de defesa completo: bloqueio em pé/agachado, rasteira (LOW), OVERHEAD, agarrão (Throw / Throw Tech) e Guard Break.',
      'Parry de precisão reduzido para 6 ticks com dano zero no perfeito e punição por erro de timing.',
      'Ataque aéreo descendente (AERIAL_DOWN), agachados completos e ataques básicos em todos os estados.',
      'Game feel v4.0: hitstop proporcional, screen shake direcional, flash de hit, números flutuantes e câmera dinâmica.',
      'Áudio procedural multicamada via Web Audio API com compressor, ducking e controles separados de volume.',
      'Empacotamento desktop (Electron Windows Setup/Portable) e pacote web portável de 221 KB.'
    ]
  },
  {
    version: 'v3.0.0',
    date: '22 Dez 2026',
    status: 'MARCO ANTERIOR',
    highlights: [
      'Sistema de combos expandido com rotas exclusivas por personagem, launchers, combos aéreos e anti-infinito.',
      'Painel permanente de controles no PC e guia de combos integrado ao menu de pausa.',
      'Modo Arcade completo com 4 estágios, chefe NULL//OMEGA e epílogos desbloqueáveis.',
      'Motor de animação esquelética 2D com 4 lutadores distintos e 4 arenas sci-fi.'
    ]
  }
];
