export type Direction = 1 | -1; // 1 = facing right, -1 = facing left

export enum FighterActionState {
  IDLE = 'IDLE',
  WALK_FORWARD = 'WALK_FORWARD',
  WALK_BACKWARD = 'WALK_BACKWARD',
  JUMP = 'JUMP',
  CROUCH = 'CROUCH',
  ATTACK_STARTUP = 'ATTACK_STARTUP',
  ATTACK_ACTIVE = 'ATTACK_ACTIVE',
  ATTACK_RECOVERY = 'ATTACK_RECOVERY',
  BLOCK = 'BLOCK',
  PARRY = 'PARRY',
  PARRY_RECOVERY = 'PARRY_RECOVERY',
  DODGE = 'DODGE',
  HITSTUN = 'HITSTUN',
  KNOCKDOWN = 'KNOCKDOWN',
  WAKEUP = 'WAKEUP',
  BURST = 'BURST',
  KNOCKOUT = 'KNOCKOUT',
  VICTORY = 'VICTORY'
}

export enum AttackType {
  LIGHT = 'LIGHT',
  HEAVY = 'HEAVY',
  OVERHEAD = 'OVERHEAD',
  AERIAL = 'AERIAL',
  AERIAL_HEAVY = 'AERIAL_HEAVY',
  AERIAL_DOWN = 'AERIAL_DOWN',
  SPECIAL = 'SPECIAL',
  ULTIMATE = 'ULTIMATE',
  THROW = 'THROW',
  BURST = 'BURST',
  CROUCH_LIGHT = 'CROUCH_LIGHT',
  CROUCH_HEAVY = 'CROUCH_HEAVY'
}

export interface Box {
  x: number;      // offset from character root x
  y: number;      // offset from character root y (ground = 0, upward is negative)
  width: number;
  height: number;
}

export interface WorldBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface AttackMoveData {
  id: string;
  name: string;
  type: AttackType;
  startupTicks: number;
  activeTicks: number;
  recoveryTicks: number;
  damage: number;
  energyGain: number;       // energy granted to attacker on hit
  energyCost: number;       // energy needed to perform
  hitstunTicks: number;
  blockstunTicks: number;
  knockbackX: number;
  knockbackY: number;
  hitbox: Box;
  unblockable?: boolean;
  hitHeight?: 'mid' | 'low' | 'overhead';
  isThrow?: boolean;
  canCancelInto?: AttackType[];
  jumpCancelOnHit?: boolean; // launcher jump-cancel for aerial combos
  hasSuperArmor?: boolean;   // absorbs 1 hit during active/late startup
  lungeSpeed?: number;       // forward or backward impulse on startup/active
  isUltimate?: boolean;      // triggers cinematic super-flash freeze
  sfx: string;
}

export interface FighterStats {
  id: string;
  name: string;
  title: string;
  passiveName?: string;
  passiveDesc?: string;
  maxHealth: number;
  walkSpeed: number;
  jumpVelocity: number;
  gravity: number;
  weight: number;           // affects knockback received
  primaryColor: string;
  secondaryColor: string;
  energyColor: string;
  silhouetteType: 'swordsman' | 'heavy' | 'assassin' | 'blaster';
  moves: Record<string, AttackMoveData>;
}

export interface FighterInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  lightAttack: boolean;
  heavyAttack: boolean;
  blockParry: boolean;
  special: boolean;
  dodge: boolean;
  burst: boolean;
  ultimate?: boolean;
  throw?: boolean;
}

export interface HitResult {
  hit: boolean;
  blocked: boolean;
  parried: boolean;
  damageDealt: number;
  hitX: number;
  hitY: number;
}
