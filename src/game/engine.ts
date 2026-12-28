import {
  CANVAS_H,
  CANVAS_W,
  Difficulty,
  EnemySpawn,
  EnemyState,
  EnemyType,
  FloatingText,
  getDerivedHeroStats,
  getHeroDamageStats,
  getXpForNextLevel,
  GraphicsQuality,
  HeroState,
  HeroUpgrades,
  HudSnapshot,
  InputState,
  LevelDef,
  MAX_HERO_LEVEL,
  POWER_COOLDOWNS,
  POWER_COSTS,
  Particle,
  PickupState,
  Projectile,
  TILE_SIZE,
  TileType,
  XpOrb,
} from './types';
import { charToTile, LEVELS } from './levels';
import { renderGame } from './renderer';
import { sound } from './audio';

export interface RunStats {
  score: number;
  gems: number;
  coins: number;
  level: number;
  xp: number;
  xpBank: number;
}

export interface HeroProgression {
  level: number;
  xp: number;
  xpBank: number;
  upgrades: HeroUpgrades;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onPhaseClear: (phaseId: number, stats: RunStats) => void;
  onVictory: (stats: RunStats) => void;
  onGameOver: (phaseId: number, stats: RunStats) => void;
}

interface EnemyStats {
  w: number;
  h: number;
  hp: number; // Common enemies in Fases 1-9 strictly 10-15 HP!
  damage: number;
  speed: number;
  xp: number;
  score: number;
  flying?: boolean;
  shieldedFront?: boolean;
  isBoss?: boolean;
}

// Balanced to the user's exact specification:
// - Common enemies (Fases 1-9): 25 HP each, giving 12 to 26 XP
// - Boss Fase 10: 100 HP, giving 50 XP
const ENEMY_DB: Record<EnemyType, EnemyStats> = {
  rat:           { w: 14, h: 10, hp: 25, damage: 1, speed: 60, xp: 12, score: 100 },
  slime:         { w: 14, h: 11, hp: 25, damage: 1, speed: 38, xp: 15, score: 110 },
  bat:           { w: 14, h: 12, hp: 25, damage: 1, speed: 56, xp: 12, score: 120, flying: true },
  skeleton:      { w: 12, h: 16, hp: 25, damage: 2, speed: 42, xp: 18, score: 140 },
  goblin:        { w: 12, h: 15, hp: 25, damage: 2, speed: 50, xp: 18, score: 150 },
  imp:           { w: 14, h: 15, hp: 25, damage: 2, speed: 48, xp: 21, score: 170, flying: true },
  ice_fairy:     { w: 12, h: 14, hp: 25, damage: 2, speed: 46, xp: 15, score: 165, flying: true },
  flaming_skull: { w: 12, h: 14, hp: 25, damage: 2, speed: 52, xp: 21, score: 180, flying: true },
  necromancer:   { w: 14, h: 18, hp: 25, damage: 2, speed: 28, xp: 23, score: 220 },
  knight:        { w: 14, h: 18, hp: 25, damage: 2, speed: 36, xp: 26, score: 240, shieldedFront: true },
  minotaur:      { w: 18, h: 22, hp: 25, damage: 3, speed: 44, xp: 26, score: 300 },
  golem:         { w: 20, h: 24, hp: 25, damage: 3, speed: 26, xp: 26, score: 320 },
  boss_beast:    { w: 34, h: 38, hp: 100, damage: 3, speed: 48, xp: 50, score: 2500, isBoss: true },
};

const GRAVITY = 720;
const MOVE_SPEED = 112;
const JUMP_VEL = -275; // ~3.4 tiles cleanly (snappy RPG platformer jump!)
const LADDER_SPEED = 86;
const JUMP_PAD_VEL = -385;

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTs = 0;
  private animTime = 0;
  private hitstopTimer = 0;
  private shakeTimer = 0;
  private shakeMag = 0;
  private hudThrottle = 0;

  private running = false;
  private paused = false;
  private difficulty: Difficulty = 'normal';
  private fancyEffects = true;
  private graphicsQuality: GraphicsQuality = 'bonito';

  private level!: LevelDef;
  private tiles: TileType[][] = [];
  private hero!: HeroState;
  private enemies: EnemyState[] = [];
  private totalEnemies = 0;
  private pickups: PickupState[] = [];
  private xpOrbs: XpOrb[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private laserActiveFlags: boolean[] = [];

  private nextId = 1;
  private hasPhaseKey = false;
  private lockedDoorWarnTimer = 0;
  private portalOpen = false;
  private phaseClearedTriggered = false;
  private phaseBannerTimer = 0;
  private respawnBannerTimer = 0;
  private levelUpFlash = 0;
  private xpBank = 0;
  private upgrades: HeroUpgrades = { hp: 0, mp: 0, speed: 0, shield: 0, cooldown: 0 };

  public input: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpPressed: false,
    attack: false,
    attackPressed: false,
    shield: false,
    firePressed: false,
    icePressed: false,
    healPressed: false,
    teleportPressed: false,
  };

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context');
    this.ctx = ctx;
    this.callbacks = callbacks;
    this.loadLevel(1, true, 1, 'normal');
  }

  public start(
    phaseId: number,
    difficulty: Difficulty,
    progression: HeroProgression,
    keepStats = false
  ) {
    this.difficulty = difficulty;
    this.xpBank = Math.max(0, Math.floor(progression.xpBank || 0));
    this.upgrades = { ...progression.upgrades };
    this.loadLevel(
      phaseId,
      !keepStats,
      Math.max(1, Math.min(MAX_HERO_LEVEL, progression.level || 1)),
      difficulty,
      Math.max(0, Math.floor(progression.xp || 0))
    );
    this.paused = false;
    this.running = true;
    this.lastTs = performance.now();
    sound.startMusic(phaseId === 10 ? 'boss' : phaseId === 6 || phaseId === 7 ? 'crystal' : 'cave');
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(this.loop);
    }
    this.emitHud();
  }

  public syncProgression(progression: HeroProgression) {
    const prevMaxHp = this.hero.maxHp;
    const prevMaxMp = this.hero.maxMp;
    this.upgrades = { ...progression.upgrades };
    this.xpBank = Math.max(0, Math.floor(progression.xpBank || 0));
    this.hero.level = Math.max(1, Math.min(MAX_HERO_LEVEL, progression.level || 1));
    this.hero.xp = Math.max(0, Math.floor(progression.xp || 0));
    this.hero.xpToNext = getXpForNextLevel(this.hero.level);

    const derived = getDerivedHeroStats(this.upgrades);
    this.hero.maxHp = derived.maxHp;
    this.hero.maxMp = derived.maxMp;
    if (derived.maxHp > prevMaxHp) {
      this.hero.hp = Math.min(derived.maxHp, this.hero.hp + (derived.maxHp - prevMaxHp));
    } else {
      this.hero.hp = Math.min(derived.maxHp, this.hero.hp);
    }
    if (derived.maxMp > prevMaxMp) {
      this.hero.mp = Math.min(derived.maxMp, this.hero.mp + (derived.maxMp - prevMaxMp));
    } else {
      this.hero.mp = Math.min(derived.maxMp, this.hero.mp);
    }
    this.emitHud();
  }

  public getProgression(): HeroProgression {
    return {
      level: this.hero.level,
      xp: this.hero.xp,
      xpBank: this.xpBank,
      upgrades: { ...this.upgrades },
    };
  }

  public resume() {
    if (!this.running) return;
    this.paused = false;
    this.lastTs = performance.now();
  }

  public pause() {
    this.paused = true;
  }

  public setFancyEffects(enabled: boolean) {
    this.fancyEffects = enabled;
    this.graphicsQuality = enabled ? (this.graphicsQuality === 'vibrante' ? 'vibrante' : 'bonito') : 'basico';
  }

  public setGraphicsQuality(quality: GraphicsQuality) {
    this.graphicsQuality = quality;
    this.fancyEffects = quality !== 'basico';
  }

  public stop() {
    this.running = false;
    this.paused = false;
    sound.stopMusic();
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public restartCurrentPhase() {
    this.loadLevel(this.level.id, true, this.hero.level, this.difficulty);
    this.paused = false;
    this.running = true;
    this.lastTs = performance.now();
    sound.startMusic(
      this.level.id === 10 ? 'boss' : this.level.id === 6 || this.level.id === 7 ? 'crystal' : 'cave'
    );
    this.emitHud();
  }

  public triggerPower(power: 'fire' | 'ice' | 'heal' | 'teleport') {
    if (power === 'fire') this.input.firePressed = true;
    if (power === 'ice') this.input.icePressed = true;
    if (power === 'heal') this.input.healPressed = true;
    if (power === 'teleport') this.input.teleportPressed = true;
  }

  public triggerAttack() {
    this.input.attackPressed = true;
  }

  public loadLevel(
    phaseId: number,
    resetHero: boolean,
    startingLevel = 1,
    difficulty: Difficulty = 'normal',
    startingXp = 0
  ) {
    this.difficulty = difficulty;
    const found = LEVELS.find((l) => l.id === phaseId) || LEVELS[0];
    this.level = found;
    this.tiles = found.rowsData.map((row) => row.split('').map(charToTile));

    const prevHero = this.hero;
    const spawnX = found.playerSpawn.tx * TILE_SIZE + 2;
    const spawnY = found.playerSpawn.ty * TILE_SIZE;

    const derived = getDerivedHeroStats(this.upgrades);
    const maxHp = derived.maxHp;
    const maxMp = derived.maxMp;
    const safeLevel = Math.max(1, Math.min(MAX_HERO_LEVEL, startingLevel));
    const startLives = difficulty === 'lenda' ? 2 : 3;

    if (resetHero || !prevHero) {
      this.hero = {
        x: spawnX,
        y: spawnY,
        w: 12,
        h: 16,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        onLadder: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        hp: maxHp,
        maxHp,
        lives: startLives,
        maxLives: 5,
        regenTimer: 0,
        lastDamageTimer: 0,
        mp: maxMp,
        maxMp,
        xp: Math.max(0, startingXp),
        xpToNext: getXpForNextLevel(safeLevel),
        level: safeLevel,
        keys: 0,
        coins: 0,
        gems: 0,
        score: 0,
        nextExtraLifeScore: 1500,
        attackTimer: 0,
        attackCooldown: 0,
        shieldActive: false,
        shieldFlash: 0,
        invulnTimer: 1.4, // safe spawn grace window (especially Fases 6, 7, 8)
        hurtTimer: 0,
        teleportCooldown: 0,
        fireCooldown: 0,
        iceCooldown: 0,
        healCooldown: 0,
        animTime: 0,
        walkFrame: 0,
        slashHitIds: new Set(),
      };
    } else {
      this.hero.x = spawnX;
      this.hero.y = spawnY;
      this.hero.vx = 0;
      this.hero.vy = 0;
      this.hero.facing = 1;
      this.hero.maxHp = maxHp;
      this.hero.maxMp = maxMp;
      this.hero.hp = Math.min(maxHp, Math.max(prevHero.hp + Math.ceil(maxHp * 0.3), Math.ceil(maxHp * 0.7))); // helpful heal entering next cave
      this.hero.mp = maxMp;
      this.hero.lastDamageTimer = 0;
      this.hero.regenTimer = 0;
      this.hero.invulnTimer = 1.6;
      this.hero.attackTimer = 0;
      this.hero.shieldActive = false;
      this.hero.fireCooldown = 0;
      this.hero.iceCooldown = 0;
      this.hero.healCooldown = 0;
      this.hero.teleportCooldown = 0;
    }

    // Spawn enemies cleanly
    this.spawnEnemiesForLevel();

    // Spawn pickups
    this.pickups = found.pickups.map((p, i) => ({
      id: this.nextId++,
      type: p.type,
      x: p.tx * TILE_SIZE,
      y: p.ty * TILE_SIZE,
      collected: false,
      opened: false,
      bobOffset: i * 0.9,
    }));

    this.xpOrbs = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.laserActiveFlags = (found.lasers || []).map(() => false);
    this.hasPhaseKey = false;
    this.lockedDoorWarnTimer = 0;
    this.portalOpen = false;
    this.phaseClearedTriggered = false;
    this.phaseBannerTimer = 2.4;
    this.respawnBannerTimer = 0;
    this.levelUpFlash = 0;

    if (found.id === 10) {
      sound.bossRoar();
      this.addShake(4, 0.35);
    }

    this.emitHud();
  }

  private spawnEnemiesForLevel() {
    this.enemies = this.level.enemies.map((sp) => this.createEnemy(sp));
    this.totalEnemies = this.enemies.length;
  }

  private createEnemy(sp: EnemySpawn): EnemyState {
    const db = ENEMY_DB[sp.type];
    const diffDmgBonus = this.difficulty === 'lenda' ? 1 : 0;
    // Keep common enemy HP strictly 10-15 HP per user spec! Boss is strictly 100 HP!
    const hp = db.isBoss ? 100 : Math.min(15, Math.max(10, db.hp));

    const x = sp.tx * TILE_SIZE + (TILE_SIZE - db.w) / 2;
    const y = (sp.ty + 1) * TILE_SIZE - db.h;
    const minX = (sp.patrolMinTx ?? Math.max(1, sp.tx - 4)) * TILE_SIZE;
    const maxX = (sp.patrolMaxTx ?? Math.min(this.level.cols - 2, sp.tx + 4)) * TILE_SIZE;

    return {
      id: this.nextId++,
      type: sp.type,
      x,
      y,
      w: db.w,
      h: db.h,
      vx: db.speed * (Math.random() > 0.5 ? 1 : -1),
      vy: 0,
      baseX: x,
      baseY: y,
      patrolMinX: minX,
      patrolMaxX: maxX,
      facing: -1,
      hp,
      maxHp: hp,
      damage: db.damage + (db.isBoss ? diffDmgBonus : 0),
      speed: db.speed * (this.difficulty === 'lenda' ? 1.15 : this.difficulty === 'aventureiro' ? 1.05 : 1),
      xpReward: db.xp,
      scoreReward: db.score,
      attackTimer: 0,
      attackCooldown: 1.4 + Math.random() * 1.4,
      freezeTimer: 0,
      burnTimer: 0,
      hurtTimer: 0,
      animTime: Math.random() * 5,
      flying: Boolean(db.flying),
      shieldedFront: Boolean(db.shieldedFront),
      isBoss: Boolean(db.isBoss),
      bossPhase: 1,
      actionTimer: 2.0,
      telegraphTimer: 0,
    };
  }

  private respawnAtPhaseStart() {
    // Keep ALL progress in the room (defeated enemies, boss HP, key, collected items, score, portal)!
    this.hero.lives -= 1;
    this.hero.hp = this.hero.maxHp;
    this.hero.mp = this.hero.maxMp;
    this.hero.x = this.level.playerSpawn.tx * TILE_SIZE + 2;
    this.hero.y = this.level.playerSpawn.ty * TILE_SIZE;
    this.hero.vx = 0;
    this.hero.vy = 0;
    this.hero.facing = 1;
    this.hero.invulnTimer = 2.2;
    this.hero.hurtTimer = 0;
    this.hero.lastDamageTimer = 0;
    this.hero.regenTimer = 0;
    this.hero.fireCooldown = 0;
    this.hero.iceCooldown = 0;
    this.hero.healCooldown = 0;
    this.hero.teleportCooldown = 0;

    this.projectiles = [];
    this.phaseClearedTriggered = false;
    this.respawnBannerTimer = 2.2;

    this.spawnBurst(this.hero.x + 6, this.hero.y + 8, '#38bdf8', 18);
    this.addFloatingText(this.hero.x + 6, this.hero.y - 8, 'RESPAWN!', '#7dd3fc', 1.0);
    sound.teleport();
    this.addShake(4, 0.25);
    this.emitHud();
  }

  /** Respawn cleanly after 0 lives WITHOUT resetting room enemies, boss HP, key, coins, or score! */
  public respawnKeepProgress() {
    const startLives = this.difficulty === 'lenda' ? 2 : 3;
    this.hero.lives = startLives;
    this.hero.hp = this.hero.maxHp;
    this.hero.mp = this.hero.maxMp;
    this.hero.x = this.level.playerSpawn.tx * TILE_SIZE + 2;
    this.hero.y = this.level.playerSpawn.ty * TILE_SIZE;
    this.hero.vx = 0;
    this.hero.vy = 0;
    this.hero.facing = 1;
    this.hero.invulnTimer = 2.4;
    this.hero.hurtTimer = 0;
    this.hero.lastDamageTimer = 0;
    this.hero.regenTimer = 0;
    this.hero.fireCooldown = 0;
    this.hero.iceCooldown = 0;
    this.hero.healCooldown = 0;
    this.hero.teleportCooldown = 0;

    this.projectiles = [];
    this.phaseClearedTriggered = false;
    this.respawnBannerTimer = 2.2;
    this.paused = false;
    this.running = true;
    this.lastTs = performance.now();

    sound.startMusic(
      this.level.id === 10 ? 'boss' : this.level.id === 6 || this.level.id === 7 ? 'crystal' : 'cave'
    );
    this.spawnBurst(this.hero.x + 6, this.hero.y + 8, '#38bdf8', 20);
    this.addFloatingText(this.hero.x + 6, this.hero.y - 8, 'RESPAWN!', '#7dd3fc', 1.0);
    sound.teleport();

    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(this.loop);
    }
    this.emitHud();
  }

  private loop = (ts: number) => {
    if (!this.running) return;
    const rawDt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    const dt = Math.min(rawDt, 0.05); // cap dt for stability

    if (!this.paused) {
      this.update(dt);
    }

    this.draw();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.animTime += dt;

    if (this.phaseBannerTimer > 0) this.phaseBannerTimer = Math.max(0, this.phaseBannerTimer - dt);
    if (this.respawnBannerTimer > 0) this.respawnBannerTimer = Math.max(0, this.respawnBannerTimer - dt);
    if (this.levelUpFlash > 0) this.levelUpFlash = Math.max(0, this.levelUpFlash - dt);
    if (this.lockedDoorWarnTimer > 0) this.lockedDoorWarnTimer = Math.max(0, this.lockedDoorWarnTimer - dt);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    // Update lasers (Fases 6 & 7)
    if (this.level.lasers) {
      this.level.lasers.forEach((l, i) => {
        const t = (this.animTime + (l.offset || 0)) % l.period;
        this.laserActiveFlags[i] = t < l.onDuration;
      });
    }

    this.updateHero(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updatePickups();
    this.updateXpOrbs(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
    this.checkLasers();
    this.checkPortal();

    // Check if phase key collected AND all enemies defeated -> unlock the locked door!
    if (!this.portalOpen && this.hasPhaseKey && this.enemies.length === 0) {
      this.portalOpen = true;
      sound.portalOpen();
      this.addFloatingText(
        this.level.portalPos.tx * TILE_SIZE + 8,
        this.level.portalPos.ty * TILE_SIZE - 32,
        'PORTA ABERTA!',
        '#38bdf8',
        1.05
      );
      this.spawnBurst(
        this.level.portalPos.tx * TILE_SIZE + 8,
        this.level.portalPos.ty * TILE_SIZE - 8,
        '#38bdf8',
        26
      );
    }

    // Clear one-shot input flags
    this.input.jumpPressed = false;
    this.input.attackPressed = false;
    this.input.firePressed = false;
    this.input.icePressed = false;
    this.input.healPressed = false;
    this.input.teleportPressed = false;

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.06) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  }

  private updateHero(dt: number) {
    const h = this.hero;
    h.animTime += dt;

    if (h.attackCooldown > 0) h.attackCooldown = Math.max(0, h.attackCooldown - dt);
    if (h.attackTimer > 0) h.attackTimer = Math.max(0, h.attackTimer - dt);
    if (h.invulnTimer > 0) h.invulnTimer = Math.max(0, h.invulnTimer - dt);
    if (h.hurtTimer > 0) h.hurtTimer = Math.max(0, h.hurtTimer - dt);
    if (h.shieldFlash > 0) h.shieldFlash = Math.max(0, h.shieldFlash - dt);
    if (h.fireCooldown > 0) h.fireCooldown = Math.max(0, h.fireCooldown - dt);
    if (h.iceCooldown > 0) h.iceCooldown = Math.max(0, h.iceCooldown - dt);
    if (h.healCooldown > 0) h.healCooldown = Math.max(0, h.healCooldown - dt);
    if (h.teleportCooldown > 0) h.teleportCooldown = Math.max(0, h.teleportCooldown - dt);

    // Passive MP regeneration scaled by Mana upgrade
    const derived = getDerivedHeroStats(this.upgrades);
    h.mp = Math.min(h.maxMp, h.mp + derived.mpRegenPerSec * dt);

    // Rule: Gradual HP Regeneration after 4.5s without taking damage!
    h.lastDamageTimer += dt;
    if (h.hp < h.maxHp && h.lastDamageTimer >= 4.5) {
      h.regenTimer += dt;
      if (h.regenTimer >= 2.2) {
        h.regenTimer = 0;
        h.hp = Math.min(h.maxHp, h.hp + 1);
        this.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, '#4ade80', 5);
        this.addFloatingText(h.x + h.w / 2, h.y - 4, '+1 HP', '#4ade80', 0.72);
      }
    } else {
      h.regenTimer = 0;
    }

    // Shield state
    h.shieldActive = this.input.shield && h.attackTimer <= 0;

    // Generous ladder detection across hero width & height
    const ladLeftC = Math.floor((h.x + 2) / TILE_SIZE);
    const ladRightC = Math.floor((h.x + h.w - 2) / TILE_SIZE);
    const ladCenterC = Math.floor((h.x + h.w / 2) / TILE_SIZE);
    const topRow = Math.floor((h.y + 2) / TILE_SIZE);
    const midRow = Math.floor((h.y + h.h / 2) / TILE_SIZE);
    const feetRow = Math.floor((h.y + h.h - 2) / TILE_SIZE);

    let ladderCol: number | null = null;
    for (const c of [ladCenterC, ladLeftC, ladRightC]) {
      if (
        this.getTile(c, feetRow) === 4 ||
        this.getTile(c, midRow) === 4 ||
        this.getTile(c, topRow) === 4
      ) {
        ladderCol = c;
        break;
      }
    }
    const touchingLadder = ladderCol !== null;

    const wasOnLadder = h.onLadder;
    const wantClimbUp = this.input.up || this.input.jump;
    const wantClimb = wantClimbUp || this.input.down;

    if (touchingLadder && wantClimb) {
      h.onLadder = true;
      h.vy = 0;
    } else if (!touchingLadder) {
      h.onLadder = false;
      if (wasOnLadder && wantClimbUp) {
        h.vy = -145;
      }
    }

    // Horizontal movement (scaled by Velocidade upgrade)
    const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const speedMult = (h.shieldActive ? 0.58 : 1.0) * derived.speedMult;
    if (moveDir !== 0) {
      h.vx = moveDir * MOVE_SPEED * speedMult;
      h.facing = moveDir as 1 | -1;
      if (h.onGround && Math.floor(h.animTime * 11) !== h.walkFrame) {
        h.walkFrame = Math.floor(h.animTime * 11);
      }
    } else {
      h.vx *= 0.65;
      if (Math.abs(h.vx) < 4) h.vx = 0;
      // Gently align hero inside the ladder column when climbing straight up/down
      if (h.onLadder && ladderCol !== null && wantClimb) {
        const targetX = ladderCol * TILE_SIZE + (TILE_SIZE - h.w) / 2;
        h.x += (targetX - h.x) * Math.min(1, dt * 16);
      }
    }

    // Vertical movement (ladder vs gravity)
    if (h.onLadder) {
      const climbDir = (this.input.down ? 1 : 0) - (wantClimbUp ? 1 : 0);
      h.vy = climbDir * LADDER_SPEED;
    } else {
      // Coyote time & jump buffering
      if (h.onGround) {
        h.coyoteTimer = 0.11;
      } else {
        h.coyoteTimer = Math.max(0, h.coyoteTimer - dt);
      }

      if (this.input.jumpPressed) {
        h.jumpBufferTimer = 0.11;
      } else {
        h.jumpBufferTimer = Math.max(0, h.jumpBufferTimer - dt);
      }

      if (h.jumpBufferTimer > 0 && h.coyoteTimer > 0) {
        h.vy = JUMP_VEL;
        h.onGround = false;
        h.coyoteTimer = 0;
        h.jumpBufferTimer = 0;
        sound.jump();
        this.spawnBurst(h.x + h.w / 2, h.y + h.h, '#cbd5e1', 4);
      }

      // Variable jump height when releasing early
      if (!this.input.jump && h.vy < -110) {
        h.vy *= 0.85;
      }

      h.vy = Math.min(420, h.vy + GRAVITY * dt);
    }

    // Sword Attack
    if (this.input.attackPressed && h.attackCooldown <= 0 && !h.shieldActive) {
      this.performSwordAttack();
    }

    // Active Sword Hitbox check during swing
    if (h.attackTimer > 0) {
      const reach = 22;
      const sx = h.facing === 1 ? h.x + h.w - 2 : h.x - reach + 2;
      const sy = h.y - 2;
      const sw = reach;
      const sh = h.h + 4;
      const dmg = getHeroDamageStats(this.upgrades).sword;

      for (const e of this.enemies) {
        if (h.slashHitIds.has(e.id)) continue;
        if (this.overlap(sx, sy, sw, sh, e.x, e.y, e.w, e.h)) {
          h.slashHitIds.add(e.id);
          // Shielded knight blocks frontal sword hits!
          const hitsFront =
            e.shieldedFront &&
            e.freezeTimer <= 0 &&
            ((e.facing === 1 && h.x > e.x) || (e.facing === -1 && h.x < e.x));
          if (hitsFront) {
            sound.shieldBlock();
            this.addFloatingText(e.x + e.w / 2, e.y - 10, 'DEFESA!', '#cbd5e1', 0.72);
            this.damageEnemy(e, 1, h.facing * 45);
          } else {
            this.damageEnemy(e, dmg, h.facing * 95);
          }
        }
      }
    }

    // 4 Elemental Powers!
    if (this.input.firePressed) this.castFire();
    if (this.input.icePressed) this.castIce();
    if (this.input.healPressed) this.castHeal();
    if (this.input.teleportPressed) this.castTeleport();

    // Move & resolve collisions X
    h.x += h.vx * dt;
    this.resolveHeroX();

    // Move & resolve collisions Y
    const prevBottom = h.y + h.h;
    h.y += h.vy * dt;
    this.resolveHeroY(prevBottom);

    // Check Jump Pads (Fase 8!) & Spikes (Fase 5!)
    const footC = Math.floor((h.x + h.w / 2) / TILE_SIZE);
    const footR = Math.floor((h.y + h.h + 1) / TILE_SIZE);
    const feetInsideR = Math.floor((h.y + h.h - 2) / TILE_SIZE);

    if (this.getTile(footC, footR) === 6 || this.getTile(footC, feetInsideR) === 6) {
      h.vy = JUMP_PAD_VEL;
      h.onGround = false;
      sound.bounce();
      this.spawnBurst(h.x + h.w / 2, h.y + h.h, '#38bdf8', 12);
    }

    if (this.getTile(footC, feetInsideR) === 5 && h.invulnTimer <= 0) {
      this.damageHero(2, 0, true);
      h.vy = -190;
    }

    // Clamp to room bounds
    h.x = Math.max(TILE_SIZE, Math.min(CANVAS_W - TILE_SIZE - h.w, h.x));
    h.y = Math.max(TILE_SIZE, Math.min(CANVAS_H - TILE_SIZE - h.h, h.y));
  }

  private performSwordAttack() {
    const h = this.hero;
    const cdMult = getDerivedHeroStats(this.upgrades).cooldownMult;
    h.attackTimer = 0.16;
    h.attackCooldown = 0.28 * cdMult;
    h.slashHitIds.clear();
    sound.slash();
    if (!h.onGround && h.vy > 0) {
      h.vy *= 0.4; // subtle satisfying air hang on slash
    }
  }

  private castFire() {
    const h = this.hero;
    if (h.fireCooldown > 0) return;
    if (h.mp < POWER_COSTS.fire) {
      sound.noMana();
      this.addFloatingText(h.x + 6, h.y - 8, 'SEM MP!', '#38bdf8', 0.72);
      return;
    }
    const cdMult = getDerivedHeroStats(this.upgrades).cooldownMult;
    h.mp -= POWER_COSTS.fire;
    h.fireCooldown = POWER_COOLDOWNS.fire * cdMult;
    sound.fireCast();

    const dmg = getHeroDamageStats(this.upgrades).fire;
    this.projectiles.push({
      id: this.nextId++,
      fromPlayer: true,
      kind: 'fire',
      x: h.x + h.w / 2 + h.facing * 8,
      y: h.y + h.h / 2 - 1,
      vx: h.facing * 235,
      vy: 0,
      r: 5.5,
      damage: dmg,
      life: 1.8,
      maxLife: 1.8,
      hitIds: new Set(),
    });
    this.spawnBurst(h.x + h.w / 2 + h.facing * 8, h.y + 8, '#f97316', 8);
  }

  private castIce() {
    const h = this.hero;
    if (h.iceCooldown > 0) return;
    if (h.mp < POWER_COSTS.ice) {
      sound.noMana();
      this.addFloatingText(h.x + 6, h.y - 8, 'SEM MP!', '#38bdf8', 0.72);
      return;
    }
    const cdMult = getDerivedHeroStats(this.upgrades).cooldownMult;
    h.mp -= POWER_COSTS.ice;
    h.iceCooldown = POWER_COOLDOWNS.ice * cdMult;
    sound.iceCast();

    const dmg = getHeroDamageStats(this.upgrades).ice;
    this.projectiles.push({
      id: this.nextId++,
      fromPlayer: true,
      kind: 'ice',
      x: h.x + h.w / 2 + h.facing * 8,
      y: h.y + h.h / 2 - 1,
      vx: h.facing * 205,
      vy: 0,
      r: 6,
      damage: dmg,
      life: 1.8,
      maxLife: 1.8,
      hitIds: new Set(),
    });
    this.spawnBurst(h.x + h.w / 2 + h.facing * 8, h.y + 8, '#38bdf8', 9);
  }

  private castHeal() {
    const h = this.hero;
    if (h.healCooldown > 0) return;
    if (h.hp >= h.maxHp) {
      this.addFloatingText(h.x + 6, h.y - 8, 'HP CHEIO', '#4ade80', 0.72);
      return;
    }
    if (h.mp < POWER_COSTS.heal) {
      sound.noMana();
      this.addFloatingText(h.x + 6, h.y - 8, 'SEM MP!', '#38bdf8', 0.72);
      return;
    }
    const cdMult = getDerivedHeroStats(this.upgrades).cooldownMult;
    h.mp -= POWER_COSTS.heal;
    h.healCooldown = POWER_COOLDOWNS.heal * cdMult;
    const healed = Math.min(Math.max(4, Math.ceil(h.maxHp * 0.25)), h.maxHp - h.hp);
    h.hp += healed;
    sound.heal();
    this.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, '#4ade80', 18);
    this.addFloatingText(h.x + h.w / 2, h.y - 10, `+${healed} HP`, '#4ade80', 0.95);
  }

  private castTeleport() {
    const h = this.hero;
    if (h.teleportCooldown > 0) return;
    if (h.mp < POWER_COSTS.teleport) {
      sound.noMana();
      this.addFloatingText(h.x + 6, h.y - 8, 'SEM MP!', '#38bdf8', 0.72);
      return;
    }
    const cdMult = getDerivedHeroStats(this.upgrades).cooldownMult;
    h.mp -= POWER_COSTS.teleport;
    h.teleportCooldown = POWER_COOLDOWNS.teleport * cdMult;
    sound.teleport();

    // Purple-cyan afterimage trail
    this.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, '#a855f7', 14);
    const maxDist = 5 * TILE_SIZE;
    let targetX = h.x;
    for (let step = 4; step <= maxDist; step += 4) {
      const testX = h.x + h.facing * step;
      if (!this.isSolidRect(testX, h.y + 1, h.w, h.h - 2)) {
        targetX = testX;
      } else {
        break;
      }
    }
    h.x = Math.max(TILE_SIZE, Math.min(CANVAS_W - TILE_SIZE - h.w, targetX));
    h.invulnTimer = Math.max(h.invulnTimer, 0.45);
    this.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, '#38bdf8', 14);
  }

  private updateEnemies(dt: number) {
    const h = this.hero;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.animTime += dt;
      if (e.hurtTimer > 0) e.hurtTimer = Math.max(0, e.hurtTimer - dt);
      if (e.telegraphTimer > 0) e.telegraphTimer = Math.max(0, e.telegraphTimer - dt);

      // Burn DoT from Fogo power!
      if (e.burnTimer > 0) {
        const prevTick = Math.floor(e.burnTimer * 2);
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        if (Math.random() < 0.35) {
          this.particles.push({
            x: e.x + Math.random() * e.w,
            y: e.y + Math.random() * e.h * 0.5,
            vx: (Math.random() - 0.5) * 14,
            vy: -24 - Math.random() * 14,
            size: 2,
            color: Math.random() > 0.5 ? '#f97316' : '#facc15',
            life: 0.25,
            maxLife: 0.25,
          });
        }
        if (Math.floor(e.burnTimer * 2) !== prevTick) {
          this.damageEnemy(e, 1, 0, true);
          if (e.hp <= 0) continue;
        }
      }

      // Frozen by Gelo power!
      if (e.freezeTimer > 0) {
        e.freezeTimer = Math.max(0, e.freezeTimer - dt);
        continue;
      }

      // AI by enemy type
      const dx = h.x + h.w / 2 - (e.x + e.w / 2);
      const dy = h.y + h.h / 2 - (e.y + e.h / 2);
      const dist = Math.hypot(dx, dy);

      if (e.isBoss) {
        this.updateBossAI(e, dx, dy, dist, dt);
      } else if (e.flying) {
        // Smarter flying AI: patrol + altitude swoop toward nearby player + dodge incoming bolts
        const chaseX = Math.abs(dx) < 165 && Math.abs(dy) < 95;
        if (chaseX) {
          const desiredVx = (dx >= 0 ? 1 : -1) * e.speed * 1.18;
          e.vx += (desiredVx - e.vx) * Math.min(1, dt * 4.5);
        }
        e.x += e.vx * dt;
        if (e.x <= e.patrolMinX) { e.x = e.patrolMinX; e.vx = Math.abs(e.speed); }
        if (e.x + e.w >= e.patrolMaxX) { e.x = e.patrolMaxX - e.w; e.vx = -Math.abs(e.speed); }

        const targetBaseY = chaseX
          ? Math.max(TILE_SIZE * 2, Math.min(e.baseY + 26, Math.max(e.baseY - 26, h.y - 4)))
          : e.baseY;
        const bobY = Math.sin(e.animTime * 3.4) * 7;
        e.y += (targetBaseY + bobY - e.y) * Math.min(1, dt * 4.2);

        // Subtle dodge nudge against incoming player projectiles
        for (const p of this.projectiles) {
          if (!p.fromPlayer) continue;
          const pdx = e.x + e.w / 2 - p.x;
          const pdy = e.y + e.h / 2 - p.y;
          if (Math.abs(pdx) < 46 && Math.abs(pdy) < 18 && pdx * p.vx > 0) {
            e.y += (pdy >= 0 ? 1 : -1) * 32 * dt;
            break;
          }
        }
        e.facing = dx >= 0 ? 1 : -1;

        if ((e.type === 'imp' || e.type === 'ice_fairy') && dist < 230) {
          e.attackCooldown -= dt;
          if (e.attackCooldown <= 0) {
            e.attackCooldown = 1.9 + Math.random() * 0.9;
            // Lead shot slightly toward player's horizontal movement
            const leadT = Math.min(0.45, dist / 150);
            const aimX = dx + h.vx * leadT;
            const aimY = dy + h.vy * leadT * 0.3;
            const ang = Math.atan2(aimY, aimX);
            this.projectiles.push({
              id: this.nextId++,
              fromPlayer: false,
              kind: e.type === 'ice_fairy' ? 'ice_bolt' : 'enemy_ember',
              x: e.x + e.w / 2,
              y: e.y + e.h / 2,
              vx: Math.cos(ang) * 124,
              vy: Math.sin(ang) * 124,
              r: 3.5,
              damage: 1,
              life: 2.5,
              maxLife: 2.5,
              hitIds: new Set(),
            });
          }
        }
      } else {
        // Smarter ground AI: detect hero, chase/flank, keep shield aimed, kite as mage, charge as minotaur
        const sameLevel = Math.abs(dy) < 56;
        const seesHero = sameLevel && Math.abs(dx) < (e.type === 'minotaur' ? 185 : 150);

        if (e.type === 'necromancer') {
          e.facing = dx >= 0 ? 1 : -1;
          // Smart spacing: step back if hero rushes too close
          if (sameLevel && Math.abs(dx) < 62) {
            e.vx = -e.facing * e.speed * 1.15;
            e.x = Math.max(e.patrolMinX, Math.min(e.patrolMaxX - e.w, e.x + e.vx * dt));
          } else if (sameLevel && Math.abs(dx) > 150 && Math.abs(dx) < 250) {
            e.vx = e.facing * e.speed * 0.7;
            e.x = Math.max(e.patrolMinX, Math.min(e.patrolMaxX - e.w, e.x + e.vx * dt));
          }
          e.attackCooldown -= dt;
          if (dist < 275 && e.attackCooldown <= 0) {
            e.attackCooldown = 1.85;
            const leadT = Math.min(0.45, dist / 140);
            const ang = Math.atan2(dy + h.vy * leadT * 0.25, dx + h.vx * leadT);
            this.projectiles.push({
              id: this.nextId++,
              fromPlayer: false,
              kind: 'enemy_orb',
              x: e.x + e.w / 2,
              y: e.y + 6,
              vx: Math.cos(ang) * 116,
              vy: Math.sin(ang) * 116,
              r: 4,
              damage: 2,
              life: 2.8,
              maxLife: 2.8,
              hitIds: new Set(),
            });
          }
        } else {
          if (seesHero) {
            const dirToHero: 1 | -1 = dx >= 0 ? 1 : -1;
            e.facing = dirToHero;

            if (e.type === 'minotaur') {
              // Minotaur winds up and charges fast toward the hero!
              e.attackCooldown -= dt;
              if (e.attackCooldown <= 0 && Math.abs(dx) > 36 && Math.abs(dx) < 165 && e.telegraphTimer <= 0) {
                e.telegraphTimer = 0.35;
                e.attackCooldown = 2.6;
                e.vx = dirToHero * e.speed * 2.15;
              } else if (e.telegraphTimer <= 0 && Math.abs(e.vx) < e.speed * 1.45) {
                e.vx = dirToHero * e.speed * 1.25;
              }
            } else if (e.type === 'knight') {
              // Knight keeps shield facing player and steadily advances
              e.vx = dirToHero * (Math.abs(dx) > 22 ? e.speed * 1.18 : e.speed * 0.35);
            } else {
              // Agile pursuit speed
              const chaseBoost = e.type === 'goblin' || e.type === 'rat' ? 1.38 : 1.22;
              e.vx = dirToHero * e.speed * chaseBoost;
            }
          } else {
            e.facing = e.vx >= 0 ? 1 : -1;
            if (Math.abs(e.vx) > e.speed * 1.05 || Math.abs(e.vx) < e.speed * 0.5) {
              e.vx = e.facing * e.speed;
            }
          }

          if (e.telegraphTimer <= 0) {
            e.x += e.vx * dt;
          }
          if (e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed);
          } else if (e.x + e.w >= e.patrolMaxX) {
            e.x = e.patrolMaxX - e.w;
            e.vx = -Math.abs(e.speed);
          }
          if (e.type === 'slime') {
            const hopSpeed = seesHero ? 6.2 : 4.5;
            const hopH = seesHero ? 10 : 7;
            e.y = e.baseY - Math.abs(Math.sin(e.animTime * hopSpeed)) * hopH;
          } else if ((e.type === 'goblin' || e.type === 'rat') && seesHero) {
            // Subtle agile hop when charging or dodging incoming player spells
            let dodging = false;
            for (const p of this.projectiles) {
              if (p.fromPlayer && Math.abs(p.x - e.x) < 42 && Math.abs(p.y - (e.y + e.h / 2)) < 16) {
                dodging = true;
                break;
              }
            }
            const hopY = dodging ? 7 : Math.abs(Math.sin(e.animTime * 9)) * 2.2;
            e.y = e.baseY - hopY;
          } else {
            e.y = e.baseY;
          }
        }
      }

      // Contact damage with Hero
      if (h.invulnTimer <= 0 && this.overlap(h.x + 1, h.y + 1, h.w - 2, h.h - 2, e.x + 1, e.y + 1, e.w - 2, e.h - 2)) {
        const push = h.x + h.w / 2 >= e.x + e.w / 2 ? 1 : -1;
        this.damageHero(e.damage, push, false);
      }
    }
  }

  private updateBossAI(e: EnemyState, dx: number, dy: number, _dist: number, dt: number) {
    e.facing = dx >= 0 ? 1 : -1;
    e.bossPhase = e.hp <= e.maxHp * 0.5 ? 2 : 1;

    e.actionTimer -= dt;
    if (e.actionTimer <= 0) {
      e.actionTimer = e.bossPhase === 2 ? 1.9 : 2.6;
      const roll = Math.random();
      if (roll < 0.45) {
        // Charge dash toward player!
        e.telegraphTimer = 0.42;
        e.vx = e.facing * (e.bossPhase === 2 ? 150 : 115);
        sound.bossRoar();
      } else if (roll < 0.78) {
        // Ground shockwave boulders left & right
        e.telegraphTimer = 0.35;
        this.addShake(4, 0.2);
        for (const dir of [-1, 1]) {
          this.projectiles.push({
            id: this.nextId++,
            fromPlayer: false,
            kind: 'shockwave',
            x: e.x + e.w / 2 + dir * 14,
            y: e.y + e.h - 6,
            vx: dir * (e.bossPhase === 2 ? 150 : 120),
            vy: 0,
            r: 5,
            damage: 2,
            life: 2.2,
            maxLife: 2.2,
            hitIds: new Set(),
          });
        }
      } else {
        // Predictive aimed embers fan based on hero velocity
        const leadT = Math.min(0.45, Math.hypot(dx, dy) / 145);
        const baseAng = Math.atan2(dy + this.hero.vy * leadT * 0.25, dx + this.hero.vx * leadT);
        const count = e.bossPhase === 2 ? 3 : 2;
        for (let k = 0; k < count; k++) {
          const spread = (k - (count - 1) / 2) * 0.24;
          this.projectiles.push({
            id: this.nextId++,
            fromPlayer: false,
            kind: 'enemy_ember',
            x: e.x + e.w / 2,
            y: e.y + 12,
            vx: Math.cos(baseAng + spread) * (e.bossPhase === 2 ? 138 : 126),
            vy: Math.sin(baseAng + spread) * (e.bossPhase === 2 ? 138 : 126),
            r: 4,
            damage: 2,
            life: 2.6,
            maxLife: 2.6,
            hitIds: new Set(),
          });
        }
      }
    }

    // Move gently when not mid-charge
    if (e.telegraphTimer <= 0) {
      e.x += e.vx * dt;
      e.vx *= 0.96;
      if (Math.abs(e.vx) < 28) {
        e.vx = e.facing * (e.bossPhase === 2 ? 52 : 38);
      }
    }

    e.x = Math.max(TILE_SIZE * 2, Math.min(CANVAS_W - TILE_SIZE * 2 - e.w, e.x));
  }

  private damageEnemy(e: EnemyState, dmg: number, knockX: number, fromDot = false) {
    e.hp -= dmg;
    e.hurtTimer = 0.2;
    if (!e.isBoss && e.freezeTimer <= 0 && knockX !== 0) {
      e.x = Math.max(e.patrolMinX, Math.min(e.patrolMaxX - e.w, e.x + knockX * 0.08));
    }

    if (!fromDot) {
      sound.hitEnemy();
      this.hitstopTimer = e.isBoss ? 0.025 : 0.035;
      this.addShake(e.isBoss ? 3 : 2, 0.1);
    }

    const dmgLabel = Number.isInteger(dmg) ? String(dmg) : dmg.toFixed(1);
    this.addFloatingText(
      e.x + e.w / 2 + (Math.random() - 0.5) * 8,
      e.y - 4,
      `-${dmgLabel}`,
      fromDot ? '#fb923c' : '#fde047',
      e.isBoss ? 0.9 : 0.78
    );
    this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, fromDot ? '#f97316' : '#fef08a', fromDot ? 3 : 6);

    if (e.hp <= 0) {
      sound.enemyDefeat();
      this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, e.isBoss ? '#f97316' : '#ef4444', e.isBoss ? 40 : 14);
      this.addScore(e.scoreReward);
      // Drop glowing green XP orb(s) (Boss drops 50 XP total!)
      this.spawnXpOrbs(e.x + e.w / 2, e.y + e.h / 2, e.xpReward, e.isBoss);
      this.hero.mp = Math.min(this.hero.maxMp, this.hero.mp + (e.isBoss ? 50 : 12));
      this.enemies = this.enemies.filter((item) => item.id !== e.id);
      if (e.isBoss) {
        this.addShake(8, 0.55);
        this.addFloatingText(e.x + e.w / 2, e.y, 'CHEFE DERROTADO!', '#fde047', 1.15);
      } else if (this.enemies.length === 0 && !this.hasPhaseKey) {
        this.addFloatingText(this.hero.x + 6, this.hero.y - 16, 'PEGUE A CHAVE!', '#fde047', 0.85);
      }
    }
  }

  private spawnXpOrbs(x: number, y: number, totalXp: number, isBoss: boolean) {
    const count = isBoss ? 10 : totalXp >= 22 ? 4 : totalXp >= 16 ? 3 : 2;
    let remaining = totalXp;
    for (let i = 0; i < count; i++) {
      const value = i === count - 1 ? remaining : Math.max(1, Math.floor(totalXp / count));
      remaining -= value;
      const spread = (i - (count - 1) / 2) * (isBoss ? 16 : 22) + (Math.random() - 0.5) * 14;
      this.xpOrbs.push({
        id: this.nextId++,
        x,
        y: y - 2,
        vx: spread,
        vy: -105 - Math.random() * 55,
        value,
        age: 0,
        phase: Math.random() * Math.PI * 2,
        isBossOrb: isBoss,
      });
    }
  }

  private updateXpOrbs(dt: number) {
    const h = this.hero;
    const hx = h.x + h.w / 2;
    const hy = h.y + h.h / 2;

    for (let i = this.xpOrbs.length - 1; i >= 0; i--) {
      const orb = this.xpOrbs[i];
      orb.age += dt;
      const dx = hx - orb.x;
      const dy = hy - orb.y;
      const dist = Math.hypot(dx, dy);

      // Gentle magnetic pull when near, or auto-collect across room after 2.6s so no XP is lost
      if (dist < 92 || orb.age > 2.6) {
        const pullSpeed = orb.age > 2.6 ? 260 : 185;
        const inv = 1 / Math.max(1, dist);
        orb.vx += (dx * inv * pullSpeed - orb.vx) * Math.min(1, dt * 8);
        orb.vy += (dy * inv * pullSpeed - orb.vy) * Math.min(1, dt * 8);
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
      } else {
        orb.vy = Math.min(260, orb.vy + 390 * dt);
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
        orb.vx *= 0.96;

        // Bounce cleanly off floor tiles
        const tc = Math.floor(orb.x / TILE_SIZE);
        const tr = Math.floor((orb.y + 3) / TILE_SIZE);
        if (this.isSolidTile(this.getTile(tc, tr)) && orb.vy > 0) {
          orb.y = tr * TILE_SIZE - 3;
          orb.vy *= -0.45;
          orb.vx *= 0.72;
        }
      }

      if (dist < 13) {
        this.gainXp(orb.value);
        sound.coin();
        this.spawnBurst(orb.x, orb.y, '#4ade80', 4);
        this.addFloatingText(hx, h.y - 10, `+${orb.value} XP`, '#4ade80', 0.68);
        this.xpOrbs.splice(i, 1);
      }
    }
  }

  private damageHero(dmg: number, pushDir: number, ignoreShield: boolean) {
    const h = this.hero;
    if (h.invulnTimer > 0) return;

    // Check Escudo (Shield block!)
    if (h.shieldActive && !ignoreShield) {
      const incomingFromFront = pushDir === 0 || pushDir === -h.facing;
      if (incomingFromFront) {
        const derived = getDerivedHeroStats(this.upgrades);
        h.shieldFlash = Math.min(0.65, derived.shieldInvulnSec);
        h.mp = Math.max(0, h.mp - derived.shieldMpCost);
        sound.shieldBlock();
        this.spawnBurst(h.x + h.w / 2 + h.facing * 8, h.y + h.h / 2, '#38bdf8', 9);
        this.addFloatingText(h.x + h.w / 2, h.y - 8, 'BLOQUEADO!', '#7dd3fc', 0.72);
        h.invulnTimer = derived.shieldInvulnSec;
        return;
      }
    }

    h.hp = Math.max(0, h.hp - dmg);
    h.lastDamageTimer = 0; // reset gradual HP regen timer
    h.regenTimer = 0;
    h.invulnTimer = 1.05;
    h.hurtTimer = 0.45;
    if (pushDir !== 0) {
      h.vx = pushDir * 120;
      h.vy = -140;
    }

    sound.hurt();
    this.addShake(4, 0.2);
    this.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, '#ef4444', 10);
    this.addFloatingText(h.x + h.w / 2, h.y - 8, `-${dmg}`, '#ef4444', 0.85);

    if (h.hp <= 0) {
      if (h.lives > 1) {
        // Extra life remaining -> Respawn at phase spawn & reset room enemies!
        this.respawnAtPhaseStart();
      } else {
        h.lives = 0;
        this.running = false;
        sound.stopMusic();
        sound.gameOver();
        this.callbacks.onGameOver(this.level.id, {
          score: h.score,
          gems: h.gems,
          coins: h.coins,
          level: h.level,
          xp: h.xp,
          xpBank: this.xpBank,
        });
      }
    }
    this.emitHud();
  }

  private updateProjectiles(dt: number) {
    const h = this.hero;

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.life <= 0 || p.x < 8 || p.x > CANVAS_W - 8 || p.y < 8 || p.y > CANVAS_H - 8) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Wall collision (except shockwave gliding floor)
      if (p.kind !== 'shockwave') {
        const c = Math.floor(p.x / TILE_SIZE);
        const r = Math.floor(p.y / TILE_SIZE);
        const tile = this.getTile(c, r);
        if (tile === 1 || tile === 2 || tile === 7) {
          this.spawnBurst(p.x, p.y, p.kind === 'ice' ? '#7dd3fc' : p.kind === 'fire' ? '#f97316' : '#c084fc', 5);
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      if (p.fromPlayer) {
        let hitConsumed = false;
        for (const e of this.enemies) {
          if (p.hitIds.has(e.id)) continue;
          if (this.overlap(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2, e.x, e.y, e.w, e.h)) {
            p.hitIds.add(e.id);
            if (p.kind === 'fire') {
              e.burnTimer = 3.2; // Queimadura (Burn DoT!)
              this.damageEnemy(e, p.damage, p.vx > 0 ? 50 : -50);
              this.addFloatingText(e.x + e.w / 2, e.y - 12, 'CHAMAS!', '#fb923c', 0.65);
            } else if (p.kind === 'ice') {
              e.freezeTimer = e.isBoss ? 1.8 : 3.2; // Congelamento!
              sound.freeze();
              this.damageEnemy(e, p.damage, 0);
              this.addFloatingText(e.x + e.w / 2, e.y - 12, 'CONGELADO!', '#7dd3fc', 0.65);
            }
            if (p.kind !== 'fire') {
              hitConsumed = true;
              break;
            }
          }
        }
        if (hitConsumed) {
          this.projectiles.splice(i, 1);
        }
      } else {
        // Enemy projectile vs Hero
        if (this.overlap(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2, h.x, h.y, h.w, h.h)) {
          const pushDir = p.vx >= 0 ? 1 : -1;
          if (h.shieldActive && pushDir === -h.facing) {
            // Shield reflects enemy projectiles!
            p.fromPlayer = true;
            p.vx = -p.vx * 1.4;
            p.vy = -p.vy * 1.1;
            p.damage = 4;
            h.shieldFlash = 0.25;
            sound.shieldBlock();
            this.spawnBurst(p.x, p.y, '#38bdf8', 7);
            this.addFloatingText(h.x + h.w / 2, h.y - 10, 'REFLETIU!', '#7dd3fc', 0.72);
          } else {
            this.damageHero(p.damage, pushDir, false);
            this.projectiles.splice(i, 1);
          }
        }
      }
    }
  }

  private updatePickups() {
    const h = this.hero;
    for (const item of this.pickups) {
      if (item.collected || item.opened) continue;
      if (this.overlap(h.x, h.y, h.w, h.h, item.x + 1, item.y + 1, 14, 14)) {
        switch (item.type) {
          case 'coin':
            item.collected = true;
            h.coins += 1;
            this.addScore(50);
            sound.coin();
            this.spawnBurst(item.x + 8, item.y + 8, '#fde047', 6);
            break;
          case 'gem_green':
          case 'gem_blue':
          case 'gem_red':
            item.collected = true;
            h.gems += 1;
            this.addScore(150);
            this.gainXp(15);
            sound.gem();
            this.spawnBurst(
              item.x + 8,
              item.y + 8,
              item.type === 'gem_green' ? '#10b981' : item.type === 'gem_blue' ? '#38bdf8' : '#ef4444',
              9
            );
            break;
          case 'heart':
            item.collected = true;
            h.hp = Math.min(h.maxHp, h.hp + 3);
            sound.heart();
            this.spawnBurst(item.x + 8, item.y + 8, '#ef4444', 9);
            this.addFloatingText(item.x + 8, item.y, '+3 HP', '#fca5a5', 0.75);
            break;
          case 'mana':
            item.collected = true;
            h.mp = Math.min(h.maxMp, h.mp + 45);
            sound.mana();
            this.spawnBurst(item.x + 8, item.y + 8, '#38bdf8', 9);
            this.addFloatingText(item.x + 8, item.y, '+MP', '#7dd3fc', 0.75);
            break;
          case 'key':
            item.collected = true;
            h.keys += 1;
            this.hasPhaseKey = true;
            this.addScore(100);
            sound.key();
            this.spawnBurst(item.x + 8, item.y + 8, '#facc15', 14);
            this.addFloatingText(
              item.x + 8,
              item.y - 4,
              this.enemies.length === 0 ? 'PORTA DESTRANCADA!' : '+CHAVE DA PORTA!',
              '#fde047',
              0.78
            );
            break;
          case 'scroll':
            item.collected = true;
            h.mp = h.maxMp;
            this.gainXp(45);
            this.addScore(200);
            sound.gem();
            this.addFloatingText(item.x + 8, item.y, '+45 XP', '#fde68a', 0.8);
            break;
          case 'star':
            item.collected = true;
            if (h.lives < h.maxLives) {
              h.lives += 1;
              this.addFloatingText(item.x + 8, item.y, '+1 VIDA!', '#fde047', 0.9);
            } else {
              h.hp = h.maxHp;
              h.mp = h.maxMp;
              this.addFloatingText(item.x + 8, item.y, 'PODER MAX!', '#fde047', 0.85);
            }
            this.addScore(300);
            sound.levelUp();
            this.spawnBurst(item.x + 8, item.y + 8, '#fde047', 16);
            break;
          case 'chest':
            item.opened = true;
            h.coins += 3;
            h.gems += 1;
            h.hp = Math.min(h.maxHp, h.hp + 2);
            h.mp = Math.min(h.maxMp, h.mp + 30);
            this.addScore(250);
            sound.key();
            this.spawnBurst(item.x + 8, item.y + 6, '#facc15', 16);
            this.addFloatingText(item.x + 8, item.y - 4, 'TESOURO!', '#fde047', 0.85);
            break;
        }
      }
    }
  }

  private checkLasers() {
    if (!this.level.lasers || this.hero.invulnTimer > 0) return;
    const h = this.hero;
    this.level.lasers.forEach((l, i) => {
      if (!this.laserActiveFlags[i]) return;
      const x1 = Math.min(l.tx1, l.tx2) * TILE_SIZE + 5;
      const y1 = Math.min(l.ty1, l.ty2) * TILE_SIZE + 5;
      const x2 = Math.max(l.tx1, l.tx2) * TILE_SIZE + 11;
      const y2 = Math.max(l.ty1, l.ty2) * TILE_SIZE + 11;
      if (this.overlap(h.x + 1, h.y + 1, h.w - 2, h.h - 2, x1, y1, x2 - x1, y2 - y1)) {
        this.damageHero(2, -h.facing, true);
      }
    });
  }

  private checkPortal() {
    if (this.phaseClearedTriggered) return;
    const h = this.hero;
    const px = this.level.portalPos.tx * TILE_SIZE + 8;
    const py = (this.level.portalPos.ty + 1) * TILE_SIZE;
    const dist = Math.hypot(h.x + h.w / 2 - px, h.y + h.h - (py - 16));
    if (dist < (this.level.id === 10 ? 32 : 24)) {
      if (!this.portalOpen) {
        if (this.lockedDoorWarnTimer <= 0) {
          this.lockedDoorWarnTimer = 1.6;
          sound.doorLocked();
          const msg = !this.hasPhaseKey
            ? 'TRANCADA! PEGUE A CHAVE'
            : 'DERROTE OS VILÕES!';
          this.addFloatingText(px, py - 42, msg, '#fde047', 0.72);
        }
        return;
      }
      this.phaseClearedTriggered = true;
      this.running = false;
      sound.stopMusic();
      sound.stageClear();

      // Collect any uncollected green XP orbs before completing the phase
      if (this.xpOrbs.length > 0) {
        const leftXp = this.xpOrbs.reduce((sum, o) => sum + o.value, 0);
        if (leftXp > 0) this.gainXp(leftXp);
        this.xpOrbs = [];
      }

      this.gainXp(50); // exact 50 XP bonus for clearing each phase
      const stats: RunStats = {
        score: h.score + 300,
        gems: h.gems,
        coins: h.coins,
        level: h.level,
        xp: h.xp,
        xpBank: this.xpBank,
      };
      h.score = stats.score;

      if (this.level.id >= 10) {
        this.callbacks.onVictory(stats);
      } else {
        this.callbacks.onPhaseClear(this.level.id, stats);
      }
    }
  }

  private addScore(amount: number) {
    this.hero.score += amount;
    if (this.hero.score >= this.hero.nextExtraLifeScore) {
      this.hero.nextExtraLifeScore += 1500;
      if (this.hero.lives < this.hero.maxLives) {
        this.hero.lives += 1;
        this.addFloatingText(this.hero.x + 6, this.hero.y - 16, '+1 VIDA EXTRA!', '#fde047', 0.9);
        sound.levelUp();
      }
    }
  }

  private gainXp(amount: number) {
    const h = this.hero;
    this.xpBank += amount;
    if (h.level >= MAX_HERO_LEVEL) {
      h.level = MAX_HERO_LEVEL;
      h.xp = 0;
      h.xpToNext = getXpForNextLevel(MAX_HERO_LEVEL);
      return;
    }
    h.xp += amount;
    while (h.level < MAX_HERO_LEVEL && h.xp >= h.xpToNext) {
      h.xp -= h.xpToNext;
      h.level += 1;
      h.xpToNext = getXpForNextLevel(h.level);
      h.hp = h.maxHp;
      h.mp = h.maxMp;
      this.levelUpFlash = 1.6;
      sound.levelUp();
      this.spawnBurst(h.x + h.w / 2, h.y + h.h / 2, '#fde047', 22);
      this.addFloatingText(h.x + h.w / 2, h.y - 14, `NIVEL ${h.level}!`, '#fde047', 1.05);
    }
    if (h.level >= MAX_HERO_LEVEL) {
      h.xp = 0;
    }
  }

  private resolveHeroX() {
    const h = this.hero;
    const topR = Math.floor((h.y + 1) / TILE_SIZE);
    const botR = Math.floor((h.y + h.h - 1) / TILE_SIZE);
    if (h.vx > 0) {
      const rightC = Math.floor((h.x + h.w) / TILE_SIZE);
      for (let r = topR; r <= botR; r++) {
        if (this.isSolidTile(this.getTile(rightC, r))) {
          h.x = rightC * TILE_SIZE - h.w;
          h.vx = 0;
          break;
        }
      }
    } else if (h.vx < 0) {
      const leftC = Math.floor(h.x / TILE_SIZE);
      for (let r = topR; r <= botR; r++) {
        if (this.isSolidTile(this.getTile(leftC, r))) {
          h.x = (leftC + 1) * TILE_SIZE;
          h.vx = 0;
          break;
        }
      }
    }
  }

  private resolveHeroY(prevBottom: number) {
    const h = this.hero;
    h.onGround = false;
    const leftC = Math.floor((h.x + 1) / TILE_SIZE);
    const rightC = Math.floor((h.x + h.w - 1) / TILE_SIZE);

    if (h.vy >= 0) {
      const botR = Math.floor((h.y + h.h) / TILE_SIZE);
      for (let c = leftC; c <= rightC; c++) {
        const t = this.getTile(c, botR);
        const tileTop = botR * TILE_SIZE;
        const canLandOneWay =
          t === 3 && !this.input.down && !h.onLadder && prevBottom <= tileTop + 5;
        if (this.isSolidTile(t) || canLandOneWay) {
          h.y = tileTop - h.h;
          h.vy = 0;
          h.onGround = true;
          break;
        }
      }
    } else if (h.vy < 0) {
      const topR = Math.floor(h.y / TILE_SIZE);
      if (h.onLadder) {
        // When climbing a ladder, only block against solid ceiling directly above the hero's center
        // so adjacent platforms next to the ladder never snag the hero's head!
        const centerC = Math.floor((h.x + h.w / 2) / TILE_SIZE);
        const aboveTile = this.getTile(centerC, topR);
        if (this.isSolidTile(aboveTile) && aboveTile !== 4) {
          h.y = (topR + 1) * TILE_SIZE;
          h.vy = 0;
        }
      } else {
        for (let c = leftC; c <= rightC; c++) {
          if (this.isSolidTile(this.getTile(c, topR))) {
            h.y = (topR + 1) * TILE_SIZE;
            h.vy = 0;
            break;
          }
        }
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.gravity) pt.vy += pt.gravity * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  private updateFloatingTexts(dt: number) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 24 + Math.random() * 68;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 16,
        size: Math.random() > 0.45 ? 2 : 3,
        color,
        life: 0.25 + Math.random() * 0.3,
        maxLife: 0.55,
        gravity: 90,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale = 0.85) {
    this.floatingTexts.push({
      x,
      y,
      vy: -24,
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
      scale,
    });
  }

  private addShake(mag: number, duration: number) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  private getTile(c: number, r: number): TileType {
    if (r < 0 || r >= this.level.rows || c < 0 || c >= this.level.cols) return 1;
    return this.tiles[r][c];
  }

  private isSolidTile(t: TileType): boolean {
    return t === 1 || t === 2 || t === 7;
  }

  private isSolidRect(x: number, y: number, w: number, h: number): boolean {
    const c1 = Math.floor(x / TILE_SIZE);
    const c2 = Math.floor((x + w) / TILE_SIZE);
    const r1 = Math.floor(y / TILE_SIZE);
    const r2 = Math.floor((y + h) / TILE_SIZE);
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        if (this.isSolidTile(this.getTile(c, r))) return true;
      }
    }
    return false;
  }

  private overlap(
    ax: number, ay: number, aw: number, ah: number,
    bx: number, by: number, bw: number, bh: number
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  private draw() {
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;

    renderGame(this.ctx, {
      level: this.level,
      tiles: this.tiles,
      hero: this.hero,
      enemies: this.enemies,
      pickups: this.pickups,
      xpOrbs: this.xpOrbs,
      projectiles: this.projectiles,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      portalOpen: this.portalOpen,
      hasPhaseKey: this.hasPhaseKey,
      animTime: this.animTime,
      shakeX,
      shakeY,
      laserActiveFlags: this.laserActiveFlags,
      fancyEffects: this.fancyEffects,
      graphicsQuality: this.graphicsQuality,
    });
  }

  private emitHud() {
    const boss = this.enemies.find((e) => e.isBoss);
    this.callbacks.onHudUpdate({
      phaseId: this.level.id,
      phaseName: this.level.name,
      phaseSubtitle: this.level.subtitle,
      hp: this.hero.hp,
      maxHp: this.hero.maxHp,
      lives: this.hero.lives,
      regenActive: this.hero.hp < this.hero.maxHp && this.hero.lastDamageTimer >= 4.5,
      mp: Math.floor(this.hero.mp),
      maxMp: this.hero.maxMp,
      xp: this.hero.xp,
      xpToNext: this.hero.xpToNext,
      xpBank: this.xpBank,
      level: this.hero.level,
      keys: this.hero.keys,
      coins: this.hero.coins,
      gems: this.hero.gems,
      score: this.hero.score,
      enemiesRemaining: this.enemies.length,
      enemiesTotal: this.totalEnemies,
      hasPhaseKey: this.hasPhaseKey,
      portalOpen: this.portalOpen,
      shieldActive: this.hero.shieldActive,
      fireCooldown: this.hero.fireCooldown,
      iceCooldown: this.hero.iceCooldown,
      healCooldown: this.hero.healCooldown,
      teleportCooldown: this.hero.teleportCooldown,
      bossName: boss ? this.level.bossTitle || 'Besta da Caverna' : undefined,
      bossHp: boss ? boss.hp : undefined,
      bossMaxHp: boss ? boss.maxHp : undefined,
      phaseBannerTimer: this.phaseBannerTimer,
      respawnBannerTimer: this.respawnBannerTimer,
      levelUpFlash: this.levelUpFlash,
    });
  }
}
