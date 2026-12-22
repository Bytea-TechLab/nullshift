export interface ParallaxLayer {
  speed: number;
  type: 'stars' | 'nebula' | 'orbital_rings' | 'station_backdrop' | 'foreground_lights';
  color: string;
}

export type ArenaTheme = 'orbital' | 'reactor' | 'citadel' | 'singularity';

export interface ArenaDefinition {
  id: string;
  name: string;
  description: string;
  theme: ArenaTheme;
  width: number;
  height: number;
  groundY: number;
  minX: number;
  maxX: number;
  parallaxLayers: ParallaxLayer[];
  accentColor: string;
  secondaryAccent: string;
  skyTop: string;
  skyBottom: string;
}

export const NEON_09: ArenaDefinition = {
  id: 'neon09',
  name: 'NEON-09',
  description: 'Estação orbital de processamento em baixa altitude',
  theme: 'orbital',
  width: 720,
  height: 360,
  groundY: 290,
  minX: 50,
  maxX: 670,
  accentColor: '#00e5ff',
  secondaryAccent: '#ff0055',
  skyTop: '#02040a',
  skyBottom: '#081226',
  parallaxLayers: [
    { speed: 0.05, type: 'stars', color: '#030511' },
    { speed: 0.12, type: 'nebula', color: '#1a0d33' },
    { speed: 0.25, type: 'orbital_rings', color: '#0d2238' },
    { speed: 0.45, type: 'station_backdrop', color: '#161d2d' },
    { speed: 0.0, type: 'foreground_lights', color: '#00f3ff' }
  ]
};

export const AETHER_CORE: ArenaDefinition = {
  id: 'aether_core',
  name: 'AETHER CORE',
  description: 'Reator quântico subterrâneo de alta pressão',
  theme: 'reactor',
  width: 720,
  height: 360,
  groundY: 290,
  minX: 50,
  maxX: 670,
  accentColor: '#ffaa00',
  secondaryAccent: '#ff2244',
  skyTop: '#0d0406',
  skyBottom: '#210c0a',
  parallaxLayers: [
    { speed: 0.05, type: 'stars', color: '#140606' },
    { speed: 0.12, type: 'nebula', color: '#3b1208' },
    { speed: 0.25, type: 'orbital_rings', color: '#3b220d' },
    { speed: 0.45, type: 'station_backdrop', color: '#241414' },
    { speed: 0.0, type: 'foreground_lights', color: '#ffaa00' }
  ]
};

export const VOID_CITADEL: ArenaDefinition = {
  id: 'void_citadel',
  name: 'VOID CITADEL',
  description: 'Torre cibernética sob tempestade eletromagnética',
  theme: 'citadel',
  width: 720,
  height: 360,
  groundY: 290,
  minX: 50,
  maxX: 670,
  accentColor: '#c300ff',
  secondaryAccent: '#00ff88',
  skyTop: '#05030f',
  skyBottom: '#140a29',
  parallaxLayers: [
    { speed: 0.05, type: 'stars', color: '#070414' },
    { speed: 0.12, type: 'nebula', color: '#240b3d' },
    { speed: 0.25, type: 'orbital_rings', color: '#190f38' },
    { speed: 0.45, type: 'station_backdrop', color: '#130e24' },
    { speed: 0.0, type: 'foreground_lights', color: '#c300ff' }
  ]
};

export const NULL_SINGULARITY: ArenaDefinition = {
  id: 'null_singularity',
  name: 'NULL SINGULARITY',
  description: 'Nexo espaço-temporal corrompido do Protocolo Ômega',
  theme: 'singularity',
  width: 720,
  height: 360,
  groundY: 290,
  minX: 50,
  maxX: 670,
  accentColor: '#ff0055',
  secondaryAccent: '#b400ff',
  skyTop: '#09020a',
  skyBottom: '#1c0519',
  parallaxLayers: [
    { speed: 0.05, type: 'stars', color: '#140314' },
    { speed: 0.12, type: 'nebula', color: '#3b0726' },
    { speed: 0.25, type: 'orbital_rings', color: '#450a2c' },
    { speed: 0.45, type: 'station_backdrop', color: '#1b071c' },
    { speed: 0.0, type: 'foreground_lights', color: '#ff0055' }
  ]
};

export const ARENAS: ArenaDefinition[] = [
  NEON_09,
  AETHER_CORE,
  VOID_CITADEL,
  NULL_SINGULARITY
];
