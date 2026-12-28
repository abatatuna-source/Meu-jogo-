export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'PHASE_CLEAR'
  | 'VICTORY'
  | 'GAME_OVER'
  | 'EXIT_SCREEN';

export type Difficulty = 'normal' | 'aventureiro' | 'lenda';

export type PowerId = 'fire' | 'ice' | 'heal' | 'teleport';

export type BiomeId =
  | 'moss_cave'       // Fase 1
  | 'gem_labyrinth'   // Fase 2
  | 'cage_dungeon'    // Fase 3
  | 'moss_crypt'      // Fase 4
  | 'labyrinth_hall'  // Fase 5
  | 'crystal_lasers'  // Fase 6
  | 'ice_fortress'    // Fase 7
  | 'mist_sanctuary'  // Fase 8
  | 'amber_catacomb'  // Fase 9
  | 'portal_boss';    // Fase 10

export type TileType =
  | 0 // empty
  | 1 // solid stone
  | 2 // mossy / accented top solid stone
  | 3 // one-way wood/stone platform
  | 4 // ladder
  | 5 // floor spikes
  | 6 // jump pad (cyan rune bounce)
  | 7; // decorative brick bridge / pillar top (solid)

export type EnemyType =
  | 'imp'
  | 'skeleton'
  | 'bat'
  | 'goblin'
  | 'flaming_skull'
  | 'knight'
  | 'minotaur'
  | 'necromancer'
  | 'golem'
  | 'ice_fairy'
  | 'rat'
  | 'slime'
  | 'boss_beast';

export type PickupType =
  | 'coin'
  | 'gem_green'
  | 'gem_blue'
  | 'gem_red'
  | 'heart'
  | 'mana'
  | 'key'
  | 'scroll'
  | 'star'
  | 'chest';

export type PropType =
  | 'mushroom'
  | 'skull'
  | 'gravestone'
  | 'cage'
  | 'crystal_blue'
  | 'crystal_cyan'
  | 'torch'
  | 'brazier'
  | 'banner'
  | 'crate'
  | 'stalactite'
  | 'vine'
  | 'lantern'
  | 'bars_window';

export interface EnemySpawn {
  type: EnemyType;
  tx: number;
  ty: number;
  patrolMinTx?: number;
  patrolMaxTx?: number;
}

export interface PickupSpawn {
  type: PickupType;
  tx: number;
  ty: number;
}

export interface PropSpawn {
  type: PropType;
  tx: number;
  ty: number;
  h?: number; // for vines / stalactites / hanging cages
}

export interface LaserDef {
  tx1: number;
  ty1: number;
  tx2: number;
  ty2: number;
  period: number;     // full cycle in seconds
  onDuration: number; // active duration in seconds
  offset?: number;    // phase offset
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  biome: BiomeId;
  cols: number;
  rows: number;
  rowsData: string[];
  playerSpawn: { tx: number; ty: number };
  portalPos: { tx: number; ty: number };
  enemies: EnemySpawn[];
  pickups: PickupSpawn[];
  props: PropSpawn[];
  lasers?: LaserDef[];
  bossTitle?: string;
}

export interface HeroState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  onLadder: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  hp: number;
  maxHp: number;
  lives: number;
  maxLives: number;
  regenTimer: number;
  lastDamageTimer: number;
  mp: number;
  maxMp: number;
  xp: number;
  xpToNext: number;
  level: number;
  keys: number;
  coins: number;
  gems: number;
  score: number;
  nextExtraLifeScore: number;
  attackTimer: number;
  attackCooldown: number;
  shieldActive: boolean;
  shieldFlash: number;
  invulnTimer: number;
  hurtTimer: number;
  teleportCooldown: number;
  fireCooldown: number;
  iceCooldown: number;
  healCooldown: number;
  animTime: number;
  walkFrame: number;
  slashHitIds: Set<number>;
}

export interface EnemyState {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  patrolMinX: number;
  patrolMaxX: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  xpReward: number;
  scoreReward: number;
  attackTimer: number;
  attackCooldown: number;
  freezeTimer: number;
  burnTimer: number;
  hurtTimer: number;
  animTime: number;
  flying: boolean;
  shieldedFront: boolean;
  isBoss: boolean;
  bossPhase: number;
  actionTimer: number;
  telegraphTimer: number;
}

export interface PickupState {
  id: number;
  type: PickupType;
  x: number;
  y: number;
  collected: boolean;
  opened?: boolean;
  bobOffset: number;
}

export interface Projectile {
  id: number;
  fromPlayer: boolean;
  kind: 'fire' | 'ice' | 'enemy_orb' | 'enemy_ember' | 'ice_bolt' | 'shockwave';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  life: number;
  maxLife: number;
  hitIds: Set<number>;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale?: number;
}

export interface XpOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  age: number;
  phase: number;
  isBossOrb?: boolean;
}

export interface HudSnapshot {
  phaseId: number;
  phaseName: string;
  phaseSubtitle: string;
  hp: number;
  maxHp: number;
  lives: number;
  regenActive: boolean;
  mp: number;
  maxMp: number;
  xp: number;
  xpToNext: number;
  xpBank: number;
  level: number;
  keys: number;
  coins: number;
  gems: number;
  score: number;
  enemiesRemaining: number;
  enemiesTotal: number;
  hasPhaseKey: boolean;
  portalOpen: boolean;
  shieldActive: boolean;
  fireCooldown: number;
  iceCooldown: number;
  healCooldown: number;
  teleportCooldown: number;
  bossName?: string;
  bossHp?: number;
  bossMaxHp?: number;
  phaseBannerTimer: number;
  respawnBannerTimer: number;
  levelUpFlash: number;
}

export type ControlStyle = 'joystick' | 'arrows';

export type GraphicsQuality = 'basico' | 'bonito' | 'vibrante';

export type UpgradeKey = 'hp' | 'mp' | 'speed' | 'shield' | 'cooldown';

export interface HeroUpgrades {
  hp: number;       // 0..150 (+1 Max HP per level)
  mp: number;       // 0..150 (+2 Max MP per level)
  speed: number;    // 0..150 (+0.45% move speed per level)
  shield: number;   // 0..150 (+shield duration & lower block MP cost)
  cooldown: number; // 0..150 (-0.45% cooldown per level)
}

export const MAX_HERO_LEVEL = 1500;
export const MAX_STAT_LEVEL = 150;

export function getXpForNextLevel(level: number): number {
  const safe = Math.max(1, Math.min(MAX_HERO_LEVEL, Math.floor(level)));
  return Math.round(50 + safe * 1.2);
}

export function getUpgradeCost(currentStatLevel: number): number {
  const safe = Math.max(0, Math.min(MAX_STAT_LEVEL, Math.floor(currentStatLevel)));
  return 20 + safe * 8;
}

export function getDerivedHeroStats(upgrades: HeroUpgrades) {
  const hpLvl = Math.max(0, Math.min(MAX_STAT_LEVEL, upgrades.hp || 0));
  const mpLvl = Math.max(0, Math.min(MAX_STAT_LEVEL, upgrades.mp || 0));
  const spdLvl = Math.max(0, Math.min(MAX_STAT_LEVEL, upgrades.speed || 0));
  const shdLvl = Math.max(0, Math.min(MAX_STAT_LEVEL, upgrades.shield || 0));
  const cdLvl = Math.max(0, Math.min(MAX_STAT_LEVEL, upgrades.cooldown || 0));

  return {
    maxHp: 25 + hpLvl,
    maxMp: 100 + mpLvl * 2,
    mpRegenPerSec: 6.5 + mpLvl * 0.08,
    speedMult: 1 + spdLvl * 0.0045,
    shieldInvulnSec: 0.25 + shdLvl * 0.012,
    shieldMpCost: Math.max(1, Math.round(5 * Math.max(0.2, 1 - shdLvl * 0.0055))),
    cooldownMult: Math.max(0.32, 1 - cdLvl * 0.0045),
  };
}

/**
 * Damage scales gently with the player's upgraded attributes (0..750 total levels),
 * staying cleanly capped at 5.5 max depending on the chosen power.
 */
export function getHeroDamageStats(upgrades: HeroUpgrades) {
  const total =
    Math.min(MAX_STAT_LEVEL, Math.max(0, upgrades.hp || 0)) +
    Math.min(MAX_STAT_LEVEL, Math.max(0, upgrades.mp || 0)) +
    Math.min(MAX_STAT_LEVEL, Math.max(0, upgrades.speed || 0)) +
    Math.min(MAX_STAT_LEVEL, Math.max(0, upgrades.shield || 0)) +
    Math.min(MAX_STAT_LEVEL, Math.max(0, upgrades.cooldown || 0));
  const ratio = total / (MAX_STAT_LEVEL * 5); // 0..1
  const round1 = (n: number) => Math.round(n * 10) / 10;

  return {
    sword: Math.min(5.5, round1(4.5 + ratio * 1.0)),
    fire: Math.min(5.5, round1(5.0 + ratio * 0.5)),
    ice: Math.min(5.0, round1(4.0 + ratio * 1.0)),
  };
}

export interface SaveData {
  unlockedPhase: number;
  completedPhases: number[];
  bestScore: number;
  totalGems: number;
  heroLevel: number;
  heroXp: number;
  xpBank: number;
  upgrades: HeroUpgrades;
  difficulty: Difficulty;
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number; // 0..100
  sfxVolume: number;   // 0..100
  showTouchControls: boolean;
  controlStyle: ControlStyle;
  buttonScale: number;   // 50..130 (%)
  buttonOpacity: number; // 20..100 (%)
  swapHands: boolean;
  showStory: boolean;
  fancyEffects: boolean;
  graphicsQuality: GraphicsQuality;
  autoSave: boolean;
  phaseBestScores: Record<number, number>;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpPressed: boolean;
  attack: boolean;
  attackPressed: boolean;
  shield: boolean;
  firePressed: boolean;
  icePressed: boolean;
  healPressed: boolean;
  teleportPressed: boolean;
}

export const POWER_COSTS = {
  fire: 20,
  ice: 22,
  heal: 35,
  teleport: 18,
  shieldBlock: 5,
} as const;

export const POWER_COOLDOWNS = {
  fire: 1.2,
  ice: 1.8,
  heal: 5.5,
  teleport: 2.2,
} as const;

export const TILE_SIZE = 16;
export const VIEW_COLS = 40;
export const VIEW_ROWS = 22;
export const CANVAS_W = VIEW_COLS * TILE_SIZE; // 640
export const CANVAS_H = VIEW_ROWS * TILE_SIZE + 8; // 360 (exact 16:9)
