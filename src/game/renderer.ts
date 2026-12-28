import {
  BiomeId,
  CANVAS_H,
  CANVAS_W,
  EnemyState,
  FloatingText,
  GraphicsQuality,
  HeroState,
  LaserDef,
  LevelDef,
  Particle,
  PickupState,
  Projectile,
  TILE_SIZE,
  TileType,
  XpOrb,
} from './types';
import {
  drawEnemy,
  drawHero,
  drawPickup,
  drawPortal,
  drawProp,
  drawSlashArc,
} from './sprites';

interface BiomePalette {
  bgTop: string;
  bgBot: string;
  backWallA: string;
  backWallB: string;
  backMortar: string;
  stoneDark: string;
  stoneBase: string;
  stoneMid: string;
  stoneHi: string;
  mortar: string;
  mossDeep: string;
  mossMid: string;
  mossBright: string;
  mossTip: string;
  platform: string;
  platformHi: string;
  platformShade: string;
  dustColor: string;
  vineColor: string;
  vineLight: string;
  torchGlow: string;
  hasMossEdges: boolean;
}

const BIOME_PALETTES: Record<BiomeId, BiomePalette> = {
  // Deep indigo-purple ruin + lush neon-emerald moss (matches the user's reference screenshot!)
  moss_cave: {
    bgTop: '#070a1c',
    bgBot: '#050714',
    backWallA: '#131630',
    backWallB: '#1c1e3e',
    backMortar: '#090b1d',
    stoneDark: '#16142e',
    stoneBase: '#232042',
    stoneMid: '#312c56',
    stoneHi: '#4a4278',
    mortar: '#0b0a1a',
    mossDeep: '#15803d',
    mossMid: '#22c55e',
    mossBright: '#4ade80',
    mossTip: '#bbf7d0',
    platform: '#7c3f18',
    platformHi: '#b4622a',
    platformShade: '#3d1c08',
    dustColor: '#fde68a',
    vineColor: '#166534',
    vineLight: '#22c55e',
    torchGlow: 'rgba(251, 146, 60, 0.32)',
    hasMossEdges: true,
  },
  gem_labyrinth: {
    bgTop: '#080c1f',
    bgBot: '#060816',
    backWallA: '#141936',
    backWallB: '#1d2446',
    backMortar: '#0a0d20',
    stoneDark: '#191d38',
    stoneBase: '#262d50',
    stoneMid: '#363f69',
    stoneHi: '#4f5c91',
    mortar: '#0b0f21',
    mossDeep: '#15803d',
    mossMid: '#22c55e',
    mossBright: '#4ade80',
    mossTip: '#bbf7d0',
    platform: '#85461b',
    platformHi: '#be6a2e',
    platformShade: '#42200a',
    dustColor: '#fde047',
    vineColor: '#15803d',
    vineLight: '#4ade80',
    torchGlow: 'rgba(251, 146, 60, 0.3)',
    hasMossEdges: true,
  },
  cage_dungeon: {
    bgTop: '#080e1c',
    bgBot: '#050912',
    backWallA: '#121b2d',
    backWallB: '#1b2740',
    backMortar: '#080d17',
    stoneDark: '#192233',
    stoneBase: '#28354d',
    stoneMid: '#3b4c6b',
    stoneHi: '#5a6e91',
    mortar: '#0a0f1a',
    mossDeep: '#334155',
    mossMid: '#475569',
    mossBright: '#64748b',
    mossTip: '#cbd5e1',
    platform: '#78350f',
    platformHi: '#b45309',
    platformShade: '#3c1806',
    dustColor: '#cbd5e1',
    vineColor: '#1e293b',
    vineLight: '#475569',
    torchGlow: 'rgba(251, 146, 60, 0.3)',
    hasMossEdges: false,
  },
  moss_crypt: {
    bgTop: '#0a1014',
    bgBot: '#060a0d',
    backWallA: '#162022',
    backWallB: '#202e30',
    backMortar: '#0b1012',
    stoneDark: '#1e2926',
    stoneBase: '#2d3b37',
    stoneMid: '#3f524c',
    stoneHi: '#5b736b',
    mortar: '#0d1412',
    mossDeep: '#3f6212',
    mossMid: '#65a30d',
    mossBright: '#84cc16',
    mossTip: '#d9f99d',
    platform: '#713f12',
    platformHi: '#a16207',
    platformShade: '#3a1e08',
    dustColor: '#d9f99d',
    vineColor: '#3f6212',
    vineLight: '#84cc16',
    torchGlow: 'rgba(251, 146, 60, 0.32)',
    hasMossEdges: true,
  },
  labyrinth_hall: {
    bgTop: '#0e0f1c',
    bgBot: '#080912',
    backWallA: '#1c1e30',
    backWallB: '#282b42',
    backMortar: '#0e0f1a',
    stoneDark: '#232438',
    stoneBase: '#33364f',
    stoneMid: '#464a69',
    stoneHi: '#62688f',
    mortar: '#111220',
    mossDeep: '#3f6212',
    mossMid: '#65a30d',
    mossBright: '#a3e635',
    mossTip: '#ecfccb',
    platform: '#78350f',
    platformHi: '#b45309',
    platformShade: '#3a1806',
    dustColor: '#fef08a',
    vineColor: '#3f6212',
    vineLight: '#84cc16',
    torchGlow: 'rgba(251, 146, 60, 0.32)',
    hasMossEdges: true,
  },
  crystal_lasers: {
    bgTop: '#061126',
    bgBot: '#040a17',
    backWallA: '#0d1e3b',
    backWallB: '#142c52',
    backMortar: '#050e1f',
    stoneDark: '#102442',
    stoneBase: '#1b3861',
    stoneMid: '#284f85',
    stoneHi: '#4273b5',
    mortar: '#081326',
    mossDeep: '#0369a1',
    mossMid: '#0ea5e9',
    mossBright: '#38bdf8',
    mossTip: '#bae6fd',
    platform: '#334155',
    platformHi: '#64748b',
    platformShade: '#17202e',
    dustColor: '#7dd3fc',
    vineColor: '#0c4a6e',
    vineLight: '#38bdf8',
    torchGlow: 'rgba(56, 189, 248, 0.28)',
    hasMossEdges: true,
  },
  ice_fortress: {
    bgTop: '#060d21',
    bgBot: '#040814',
    backWallA: '#0f1b38',
    backWallB: '#17274d',
    backMortar: '#060d1f',
    stoneDark: '#152545',
    stoneBase: '#223861',
    stoneMid: '#314e82',
    stoneHi: '#4d73b3',
    mortar: '#091224',
    mossDeep: '#0284c7',
    mossMid: '#38bdf8',
    mossBright: '#7dd3fc',
    mossTip: '#f0f9ff',
    platform: '#475569',
    platformHi: '#94a3b8',
    platformShade: '#1e293b',
    dustColor: '#bae6fd',
    vineColor: '#0369a1',
    vineLight: '#7dd3fc',
    torchGlow: 'rgba(56, 189, 248, 0.3)',
    hasMossEdges: true,
  },
  mist_sanctuary: {
    bgTop: '#091524',
    bgBot: '#060e18',
    backWallA: '#132438',
    backWallB: '#1d344d',
    backMortar: '#0a1420',
    stoneDark: '#1b2c40',
    stoneBase: '#294059',
    stoneMid: '#3b5775',
    stoneHi: '#587ca1',
    mortar: '#0c1724',
    mossDeep: '#0e7490',
    mossMid: '#06b6d4',
    mossBright: '#22d3ee',
    mossTip: '#cffafe',
    platform: '#475569',
    platformHi: '#64748b',
    platformShade: '#1e293b',
    dustColor: '#a5f3fc',
    vineColor: '#155e75',
    vineLight: '#22d3ee',
    torchGlow: 'rgba(251, 146, 60, 0.28)',
    hasMossEdges: true,
  },
  amber_catacomb: {
    bgTop: '#0c141d',
    bgBot: '#070c12',
    backWallA: '#18242e',
    backWallB: '#223340',
    backMortar: '#0b1218',
    stoneDark: '#1f2b33',
    stoneBase: '#30414c',
    stoneMid: '#435866',
    stoneHi: '#627e91',
    mortar: '#0d151a',
    mossDeep: '#b45309',
    mossMid: '#d97706',
    mossBright: '#f59e0b',
    mossTip: '#fde68a',
    platform: '#78350f',
    platformHi: '#b45309',
    platformShade: '#3d1906',
    dustColor: '#fde68a',
    vineColor: '#155e75',
    vineLight: '#06b6d4',
    torchGlow: 'rgba(251, 146, 60, 0.34)',
    hasMossEdges: true,
  },
  portal_boss: {
    bgTop: '#170f14',
    bgBot: '#0b070a',
    backWallA: '#291c1e',
    backWallB: '#382526',
    backMortar: '#140c0e',
    stoneDark: '#2e1f1e',
    stoneBase: '#45302c',
    stoneMid: '#5e423a',
    stoneHi: '#856054',
    mortar: '#170e0d',
    mossDeep: '#9a3412',
    mossMid: '#d97706',
    mossBright: '#fbbf24',
    mossTip: '#fef08a',
    platform: '#7c2d12',
    platformHi: '#b45309',
    platformShade: '#3b1306',
    dustColor: '#fed7aa',
    vineColor: '#7f1d1d',
    vineLight: '#b91c1c',
    torchGlow: 'rgba(251, 146, 60, 0.38)',
    hasMossEdges: false,
  },
};

// Deterministic pixel hash for organic hand-crafted brick/moss variation
function hash2(x: number, y: number): number {
  let n = x * 374761393 + y * 668265263;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) % 100;
}

export interface RenderState {
  level: LevelDef;
  tiles: TileType[][];
  hero: HeroState;
  enemies: EnemyState[];
  pickups: PickupState[];
  xpOrbs?: XpOrb[];
  projectiles: Projectile[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  portalOpen: boolean;
  hasPhaseKey?: boolean;
  animTime: number;
  shakeX: number;
  shakeY: number;
  laserActiveFlags: boolean[];
  fancyEffects?: boolean;
  graphicsQuality?: GraphicsQuality;
}

export function renderGame(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { level, tiles, hero, enemies, pickups, projectiles, particles, floatingTexts, portalOpen, animTime } = state;
  const quality: GraphicsQuality =
    state.graphicsQuality ?? (state.fancyEffects === false ? 'basico' : 'bonito');
  const isBasic = quality === 'basico';
  const isVibrant = quality === 'vibrante';
  const fancy = !isBasic;
  const pal = BIOME_PALETTES[level.biome];

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(state.shakeX), Math.round(state.shakeY));

  // 1. Deep layered cavern atmosphere gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bgGrad.addColorStop(0, pal.bgTop);
  bgGrad.addColorStop(0.55, pal.backWallA);
  bgGrad.addColorStop(1, pal.bgBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(-10, -10, CANVAS_W + 20, CANVAS_H + 20);

  // 2. Multi-layer cavern depth silhouettes, arches & crumbling stone brick ruins
  drawRichBackground(ctx, level.biome, pal, level.id, animTime, fancy);

  // 2b. Diagonal volumetric light shafts (god rays) streaming from ceiling gaps
  if (fancy) {
    drawGodRays(ctx, level.biome, animTime, level.id, isVibrant ? 1.75 : 1.0);
  }

  // 3. Soft floating ambient dust / ember motes & purely decorative critters with glowing eyes
  drawAmbientMotes(ctx, pal.dustColor, animTime, level.id, isVibrant ? 28 : 18);
  if (fancy) {
    drawDecorativeCritters(ctx, level.biome, animTime, level.id, isVibrant);
  }

  // 4. Back Props (hanging crimson banners, cages, bars, vines, stalactites, lanterns)
  for (const p of level.props) {
    if (
      p.type === 'cage' ||
      p.type === 'bars_window' ||
      p.type === 'banner' ||
      p.type === 'vine' ||
      p.type === 'stalactite' ||
      p.type === 'lantern'
    ) {
      drawProp(ctx, p.type, p.tx * TILE_SIZE, p.ty * TILE_SIZE, animTime, p.h);
    }
  }

  // 5. Handcrafted cobblestone tiles with wrapping lush moss overhangs!
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const t = tiles[r][c];
      if (t === 0) continue;
      drawTile(ctx, t, c * TILE_SIZE, r * TILE_SIZE, c, r, tiles, pal, animTime);
    }
  }

  // 6. Foreground Props (pedestal torches, braziers, wooden crates, crystals, skulls, mushrooms)
  for (const p of level.props) {
    if (
      p.type === 'mushroom' ||
      p.type === 'skull' ||
      p.type === 'gravestone' ||
      p.type === 'crystal_blue' ||
      p.type === 'crystal_cyan' ||
      p.type === 'torch' ||
      p.type === 'brazier' ||
      p.type === 'crate'
    ) {
      drawProp(ctx, p.type, p.tx * TILE_SIZE, p.ty * TILE_SIZE, animTime, p.h);
      if (fancy && (p.type === 'torch' || p.type === 'brazier')) {
        const boost = isVibrant ? 1.38 : 1.0;
        const fl = (46 + Math.sin(animTime * 13 + p.tx * 2) * 5) * boost;
        drawGlow(ctx, p.tx * TILE_SIZE + 8, p.ty * TILE_SIZE + 4, fl, pal.torchGlow);
        drawGlow(ctx, p.tx * TILE_SIZE + 8, p.ty * TILE_SIZE + 4, 18 * boost, 'rgba(254, 240, 138, 0.36)');
      } else if (fancy && (p.type === 'crystal_blue' || p.type === 'crystal_cyan')) {
        drawGlow(ctx, p.tx * TILE_SIZE + 8, p.ty * TILE_SIZE + 8, isVibrant ? 48 : 34, isVibrant ? 'rgba(56, 189, 248, 0.36)' : 'rgba(56, 189, 248, 0.25)');
      }
    }
  }

  // 7. Exit Door / Portal (locked with golden padlock until key is collected!)
  const px = level.portalPos.tx * TILE_SIZE + 8;
  const py = (level.portalPos.ty + 1) * TILE_SIZE;
  drawPortal(ctx, px, py, portalOpen, level.id === 10, animTime, Boolean(state.hasPhaseKey));

  if (portalOpen) {
    const arrowBob = Math.sin(animTime * 7) * 3;
    const ay = py - (level.id === 10 ? 70 : 44) + arrowBob;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(px - 6, ay - 6);
    ctx.lineTo(px + 6, ay - 6);
    ctx.lineTo(px, ay);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px - 1, ay - 9, 2, 4);
  }

  // 8. Laser Traps (Fases 6 & 7)
  if (level.lasers) {
    level.lasers.forEach((laser, i) => {
      drawLaser(ctx, laser, state.laserActiveFlags[i], animTime);
    });
  }

  // 9. Pickups
  for (const item of pickups) {
    if (item.collected) continue;
    drawPickup(ctx, item.type, item.x, item.y, animTime, item.bobOffset, item.opened);
    if (fancy) {
      const gBoost = isVibrant ? 1.38 : 1.0;
      if (item.type === 'coin') {
        drawGlow(ctx, item.x + 8, item.y + 8, 16 * gBoost, isVibrant ? 'rgba(250,204,21,0.32)' : 'rgba(250,204,21,0.2)');
      } else if (item.type === 'key') {
        const kPulse = (24 + Math.sin(animTime * 5) * 4) * gBoost;
        drawGlow(ctx, item.x + 8, item.y + 8, kPulse, isVibrant ? 'rgba(250,204,21,0.5)' : 'rgba(250,204,21,0.34)');
      } else if (item.type === 'gem_blue' || item.type === 'gem_green' || item.type === 'gem_red' || item.type === 'star') {
        const col =
          item.type === 'gem_blue'
            ? 'rgba(56,189,248,0.28)'
            : item.type === 'gem_green'
            ? 'rgba(16,185,129,0.28)'
            : item.type === 'gem_red'
            ? 'rgba(239,68,68,0.28)'
            : 'rgba(250,204,21,0.38)';
        drawGlow(ctx, item.x + 8, item.y + 8, 19 * gBoost, col);
      }
    }
  }

  // 9b. Green XP Orbs dropped by defeated enemies
  if (state.xpOrbs && state.xpOrbs.length > 0) {
    for (const orb of state.xpOrbs) {
      const pulse = 0.85 + Math.sin(animTime * 9 + orb.phase) * 0.18;
      const r = orb.isBossOrb ? 3.8 : 2.9;
      ctx.save();
      drawGlow(ctx, orb.x, orb.y, (orb.isBossOrb ? 14 : 10) * pulse, 'rgba(34,197,94,0.45)');
      // Outer dark rim for contrast
      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r + 0.9, 0, Math.PI * 2);
      ctx.fill();
      // Main emerald sphere
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
      ctx.fill();
      // Bright lime inner core
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.arc(orb.x - 0.5, orb.y - 0.5, r * 0.58, 0, Math.PI * 2);
      ctx.fill();
      // Specular glint
      ctx.fillStyle = '#f0fdf4';
      ctx.beginPath();
      ctx.arc(orb.x - r * 0.35, orb.y - r * 0.38, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 10. Enemies + grounded elliptical contact shadows + mini HP bars
  for (const e of enemies) {
    // Ground contact shadow (adds strong volume & grounds sprites)
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(
      e.x + e.w / 2,
      e.flying ? e.baseY + e.h + 12 : e.y + e.h - 1,
      e.isBoss ? e.w * 0.46 : e.w * 0.44,
      e.isBoss ? 4.5 : 2.4,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    const hurtFlash = e.hurtTimer > 0 && Math.floor(e.hurtTimer * 30) % 2 === 0;
    drawEnemy(
      ctx,
      e.type,
      e.x,
      e.y,
      e.w,
      e.h,
      e.facing,
      e.animTime,
      hurtFlash,
      e.freezeTimer > 0,
      e.burnTimer > 0,
      e.telegraphTimer,
      isVibrant
    );

    if (!e.isBoss) {
      const bw = Math.max(14, e.w);
      const bx = Math.round(e.x + e.w / 2 - bw / 2);
      const by = Math.round(e.y - 7);
      const ratio = Math.max(0, Math.min(1, e.hp / e.maxHp));
      ctx.fillStyle = '#090b10';
      ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
      ctx.fillStyle = e.freezeTimer > 0 ? '#38bdf8' : '#ef4444';
      ctx.fillRect(bx, by, Math.round(bw * ratio), 2);
    }
  }

  // 11. Hero
  const heroHurtFlash = hero.invulnTimer > 0 && Math.floor(hero.invulnTimer * 24) % 2 === 0 && hero.hurtTimer > 0;
  const heroState =
    hero.attackTimer > 0
      ? 'attack'
      : hero.onLadder && Math.abs(hero.vy) > 5
      ? 'climb'
      : !hero.onGround
      ? 'jump'
      : Math.abs(hero.vx) > 8
      ? 'run'
      : 'idle';

  drawHero(
    ctx,
    hero.x,
    hero.y,
    hero.facing,
    hero.walkFrame,
    heroState,
    heroHurtFlash,
    hero.shieldActive,
    hero.shieldFlash,
    hero.animTime,
    isVibrant
  );

  // Subtle warm aura around our crimson hero (stronger in Vibrante mode!)
  if (fancy) {
    drawGlow(ctx, hero.x + 7, hero.y + 8, isVibrant ? 48 : 34, isVibrant ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.12)');
    drawGlow(ctx, hero.x + 7, hero.y + 8, isVibrant ? 30 : 22, isVibrant ? 'rgba(251, 191, 36, 0.16)' : 'rgba(251, 191, 36, 0.08)');
  }

  if (hero.attackTimer > 0) {
    drawSlashArc(ctx, hero.x, hero.y, hero.facing, 1 - hero.attackTimer / 0.16);
  }

  // 12. Projectiles
  for (const pr of projectiles) {
    if (pr.kind === 'fire') {
      drawGlow(ctx, pr.x, pr.y, 18, 'rgba(249,115,22,0.5)');
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r - 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pr.x - 1, pr.y - 1, 2, 2);
    } else if (pr.kind === 'ice') {
      drawGlow(ctx, pr.x, pr.y, 16, 'rgba(56,189,248,0.5)');
      const dir = pr.vx >= 0 ? 1 : -1;
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(pr.x - 6, pr.y - 3, 12, 6);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(pr.x - 4, pr.y - 2, 8, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pr.x + dir * 2, pr.y - 1, 4, 2);
    } else if (pr.kind === 'enemy_orb') {
      drawGlow(ctx, pr.x, pr.y, 13, 'rgba(168,85,247,0.45)');
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0abfc';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r - 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.kind === 'enemy_ember') {
      drawGlow(ctx, pr.x, pr.y, 11, 'rgba(239,68,68,0.4)');
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(pr.x - 1.5, pr.y - 1.5, 3, 3);
    } else if (pr.kind === 'ice_bolt') {
      drawGlow(ctx, pr.x, pr.y, 12, 'rgba(56,189,248,0.42)');
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(pr.x - 1, pr.y - 1, 2, 2);
    } else if (pr.kind === 'shockwave') {
      drawGlow(ctx, pr.x, pr.y, 14, 'rgba(249,115,22,0.48)');
      ctx.fillStyle = '#b45309';
      ctx.fillRect(pr.x - 5, pr.y - 6, 10, 10);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(pr.x - 3, pr.y - 4, 6, 6);
    }
  }

  // 13. Particles
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.round(pt.size), Math.round(pt.size));
  }
  ctx.globalAlpha = 1;

  // 14. Floating damage / RPG text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ft of floatingTexts) {
    ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
    const size = Math.round(8 * (ft.scale || 1));
    ctx.font = `bold ${size}px "Press Start 2P", monospace`;
    ctx.fillStyle = '#090b10';
    ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
  }
  ctx.globalAlpha = 1;

  // 15. Soft drifting cavern ground mist / fog band & glowing fireflies (vagalumes)
  if (fancy) {
    drawGroundMist(ctx, level.biome, animTime, isVibrant ? 1.55 : 1.0);
    drawFireflies(ctx, level.biome, animTime, level.id, true, isVibrant ? 24 : 11);
  }
  if (isVibrant) {
    drawVibrantSparkles(ctx, level.biome, animTime, level.id);
  }

  // 16. Rich deep edge vignette for dramatic lighting contrast
  const vig = ctx.createRadialGradient(
    CANVAS_W / 2,
    CANVAS_H / 2,
    isVibrant ? 175 : fancy ? 155 : 135,
    CANVAS_W / 2,
    CANVAS_H / 2,
    430
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, isVibrant ? 'rgba(2,4,16,0.48)' : fancy ? 'rgba(2,4,14,0.46)' : 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.restore();
}

function drawGlow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  // Smooth radial atmospheric lighting for rich depth & warmth (replaces flat blocky squares!)
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 0, x, y, Math.max(4, r));
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(4, r), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGodRays(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  animTime: number,
  seed: number,
  intensity = 1.0
) {
  const rayColor =
    biome === 'crystal_lasers' || biome === 'ice_fortress' || biome === 'mist_sanctuary'
      ? '125, 211, 252'
      : biome === 'portal_boss'
      ? '251, 146, 60'
      : biome === 'amber_catacomb'
      ? '253, 230, 138'
      : '165, 195, 255';

  ctx.save();
  const count = intensity > 1.3 ? 5 : 4;
  for (let i = 0; i < count; i++) {
    const baseX = 55 + ((i * 135 + seed * 37) % 510);
    const width = 46 + (i % 2) * 26;
    const sway = Math.sin(animTime * 0.45 + i * 1.7) * 10;
    const alpha = (0.055 + Math.sin(animTime * 0.9 + i * 2.1) * 0.02) * intensity;
    const g = ctx.createLinearGradient(baseX, 0, baseX + 55, CANVAS_H * 0.85);
    g.addColorStop(0, `rgba(${rayColor}, ${Math.min(0.28, alpha * 1.6)})`);
    g.addColorStop(0.65, `rgba(${rayColor}, ${Math.min(0.14, alpha * 0.55)})`);
    g.addColorStop(1, `rgba(${rayColor}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(baseX + sway, 0);
    ctx.lineTo(baseX + width + sway, 0);
    ctx.lineTo(baseX + width + 95 + sway, CANVAS_H);
    ctx.lineTo(baseX + 55 + sway, CANVAS_H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawGroundMist(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  animTime: number,
  intensity = 1.0
) {
  const mistRgb =
    biome === 'portal_boss'
      ? '120, 40, 30'
      : biome === 'crystal_lasers' || biome === 'ice_fortress' || biome === 'mist_sanctuary'
      ? '56, 140, 195'
      : biome === 'amber_catacomb'
      ? '145, 95, 45'
      : '65, 88, 138';

  ctx.save();
  const baseGrad = ctx.createLinearGradient(0, CANVAS_H - 95, 0, CANVAS_H);
  baseGrad.addColorStop(0, `rgba(${mistRgb}, 0)`);
  baseGrad.addColorStop(1, `rgba(${mistRgb}, ${Math.min(0.38, 0.22 * intensity)})`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, CANVAS_H - 95, CANVAS_W, 95);

  const count = intensity > 1.2 ? 8 : 5;
  for (let i = 0; i < count; i++) {
    const w = 180 + (i % 3) * 55;
    const x = ((i * 125 + animTime * (10 + (i % 2) * 5)) % (CANVAS_W + w)) - w;
    const y = CANVAS_H - 22 - (i % 3) * 14 + Math.sin(animTime * 0.6 + i) * 4;
    const mg = ctx.createRadialGradient(x + w / 2, y, 6, x + w / 2, y, w * 0.55);
    mg.addColorStop(0, `rgba(${mistRgb}, ${Math.min(0.26, 0.15 * intensity)})`);
    mg.addColorStop(1, `rgba(${mistRgb}, 0)`);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y, w * 0.55, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRichBackground(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  pal: BiomePalette,
  seed: number,
  animTime: number,
  fancy: boolean
) {
  // Distant layered cavern ridge & stalactite silhouettes for natural depth
  if (fancy) {
    ctx.save();
    // Far cavern vaulted ceiling stalactites
    ctx.fillStyle = 'rgba(4, 6, 16, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= CANVAS_W; x += 28) {
      const h = 24 + (hash2(x + seed * 11, 7) % 44);
      ctx.lineTo(x, h);
      ctx.lineTo(x + 14, Math.max(12, h - 18));
    }
    ctx.lineTo(CANVAS_W, 0);
    ctx.closePath();
    ctx.fill();

    // Far rocky mountain ridges inside the cavern horizon
    ctx.fillStyle = pal.backWallA;
    ctx.globalAlpha = 0.48;
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_H);
    for (let x = 0; x <= CANVAS_W; x += 40) {
      const y = 175 + Math.sin(x * 0.015 + seed) * 28 + (hash2(x, seed * 5) % 24);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(CANVAS_W, CANVAS_H);
    ctx.closePath();
    ctx.fill();

    // Midground gothic stone arches echoing deep ancient ruins
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = pal.backMortar;
    for (let ax = 68; ax < CANVAS_W; ax += 128) {
      ctx.beginPath();
      ctx.moveTo(ax - 26, CANVAS_H);
      ctx.lineTo(ax - 26, 130);
      ctx.quadraticCurveTo(ax, 76, ax + 26, 130);
      ctx.lineTo(ax + 26, CANVAS_H);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.stoneDark;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }
  // Hand-scattered background crumbling stone brick clusters (exact vibe of screenshot!)
  for (let r = 1; r < 21; r++) {
    for (let c = 1; c < 39; c++) {
      const h = hash2(c + seed * 7, r * 3 + seed);
      if (h < 52) continue; // deep dark void openings between ruin walls
      const bx = c * 16;
      const by = r * 16;
      const off = (r % 2) * 8;
      // Mortar base
      ctx.fillStyle = pal.backMortar;
      ctx.fillRect(bx - off, by, 16, 16);
      // Varied brick blocks
      ctx.fillStyle = h > 80 ? pal.backWallB : pal.backWallA;
      ctx.fillRect(bx - off + 1, by + 1, 14, 6);
      ctx.fillRect(bx - off + 1, by + 9, 6, 6);
      ctx.fillRect(bx - off + 9, by + 9, 6, 6);

      // Subtle brick top highlight on select ruin blocks
      if (h > 88) {
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        ctx.fillRect(bx - off + 1, by + 1, 14, 1);
      }

      // Organic creeping leafy moss vines on background ruins!
      if (pal.hasMossEdges && h > 90) {
        ctx.fillStyle = pal.vineColor;
        ctx.fillRect(bx + 3, by + 4, 3, 2);
        ctx.fillRect(bx + 6, by + 6, 4, 2);
        ctx.fillRect(bx + 4, by + 9, 3, 3);
        ctx.fillStyle = pal.vineLight;
        ctx.fillRect(bx + 4, by + 4, 1, 2);
        ctx.fillRect(bx + 7, by + 6, 2, 1);
      }
    }
  }

  // Signature architectural landmark per biome
  if (biome === 'labyrinth_hall') {
    ctx.fillStyle = '#121320';
    ctx.fillRect(216, 80, 208, 176);
    ctx.strokeStyle = '#4c5163';
    ctx.lineWidth = 3;
    ctx.strokeRect(218, 82, 204, 172);
    ctx.fillStyle = '#363a52';
    for (let i = 0; i < 6; i++) {
      const ox = 232 + i * 30;
      ctx.fillRect(ox, 94, 4, 140);
      ctx.fillRect(ox - 10, 110 + (i % 3) * 38, 22, 4);
    }
    for (let j = 0; j < 5; j++) {
      ctx.fillRect(230 + (j % 2) * 32, 102 + j * 30, 120, 4);
    }
  } else if (biome === 'portal_boss') {
    ctx.fillStyle = '#181010';
    ctx.beginPath();
    ctx.arc(320, 260, 240, Math.PI, 0);
    ctx.lineTo(560, 320);
    ctx.lineTo(80, 320);
    ctx.closePath();
    ctx.fill();

    const pillars = [180, 248, 392, 460];
    for (const px of pillars) {
      ctx.fillStyle = '#3d2f28';
      ctx.fillRect(px - 10, 92, 20, 212);
      ctx.fillStyle = '#5c473c';
      ctx.fillRect(px - 6, 92, 4, 212);
      ctx.fillStyle = '#291e19';
      ctx.fillRect(px - 13, 88, 26, 8);
      ctx.fillRect(px - 13, 296, 26, 8);
    }

    const pulse = Math.sin(animTime * 2) * 14;
    drawGlow(ctx, 320, 250, 130 + pulse, 'rgba(56, 189, 248, 0.16)');
  } else if (biome === 'moss_crypt') {
    ctx.fillStyle = '#0c1210';
    ctx.beginPath();
    ctx.arc(320, 280, 210, Math.PI, 0);
    ctx.lineTo(530, 310);
    ctx.lineTo(110, 310);
    ctx.closePath();
    ctx.fill();
  } else if (biome === 'crystal_lasers' || biome === 'ice_fortress') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.fillRect(100, 32, 3, 260);
    ctx.fillRect(320, 16, 3, 280);
    ctx.fillRect(520, 48, 3, 250);
  }
}

function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  color: string,
  animTime: number,
  seed: number,
  count = 18
) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const base = (i * 97 + seed * 31) % 600;
    const x = 20 + ((base + Math.sin(animTime * 0.65 + i) * 16) % (CANVAS_W - 40));
    const y = 24 + ((i * 53 + animTime * (6 + (i % 4) * 2)) % (CANVAS_H - 60));
    ctx.globalAlpha = 0.24 + Math.sin(animTime * 2.4 + i) * 0.15;
    ctx.fillRect(Math.round(x), Math.round(CANVAS_H - 20 - y), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
}

/** Purely decorative ambient critters with glowing eyes (zero collision, zero interaction) */
function drawDecorativeCritters(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  animTime: number,
  seed: number,
  vibrant: boolean
) {
  const isCold = biome === 'crystal_lasers' || biome === 'ice_fortress' || biome === 'mist_sanctuary';
  const isHot = biome === 'portal_boss' || biome === 'amber_catacomb';
  const eyePalette = isCold
    ? ['#7dd3fc', '#bae6fd', '#6ee7b7']
    : isHot
    ? ['#fde047', '#fdba74', '#fef08a']
    : ['#fde047', '#86efac', '#7dd3fc'];

  ctx.save();

  // 1) Tiny smooth rounded background critters scurrying peacefully across distant stone ledges
  const groundCount = vibrant ? 7 : 5;
  for (let i = 0; i < groundCount; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const spd = 12 + (i % 3) * 5 + (seed % 3);
    const span = CANVAS_W + 40;
    const startOffset = (i * 137 + seed * 53) % span;
    const rawX = (startOffset + animTime * spd * dir) % span;
    const x = (rawX < 0 ? rawX + span : rawX) - 20;
    const laneY = CANVAS_H - 22 - (i % 3) * 42 + Math.sin(animTime * 2.2 + i * 2) * 1.2;
    const blinking = Math.sin(animTime * 1.9 + i * 2.7) > 0.94;
    const eyeCol = eyePalette[i % eyePalette.length];

    // Curved wispy tail
    ctx.globalAlpha = vibrant ? 0.65 : 0.55;
    ctx.strokeStyle = '#0d1324';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x - dir * 3.5, laneY + 1);
    ctx.quadraticCurveTo(x - dir * 7.5, laneY - 1, x - dir * 8.5, laneY - 3.5);
    ctx.stroke();

    // Smooth rounded body + cute pointed ears
    ctx.fillStyle = '#0c1122';
    ctx.beginPath();
    ctx.ellipse(x, laneY, 4.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + dir * 1.2, laneY - 2.6, 1.3, 1.5, dir * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - dir * 0.8, laneY - 2.5, 1.2, 1.4, -dir * 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing little rounded eyes
    if (!blinking) {
      const ex = x + dir * 1.6;
      drawGlow(ctx, ex, laneY - 0.5, vibrant ? 8 : 5, `${eyeCol}66`);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = eyeCol;
      ctx.beginPath();
      ctx.arc(ex - 1, laneY - 0.5, 0.85, 0, Math.PI * 2);
      ctx.arc(ex + 1.4, laneY - 0.5, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2) Tiny smooth fluttering cavern moths/bats drifting overhead with bright glowing eyes
  const airCount = vibrant ? 6 : 4;
  for (let i = 0; i < airCount; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const spd = 16 + (i % 2) * 8;
    const span = CANVAS_W + 60;
    const offset = (i * 179 + seed * 71) % span;
    const rawX = (offset + animTime * spd * dir) % span;
    const x = (rawX < 0 ? rawX + span : rawX) - 30;
    const y = 58 + (i * 41) % 130 + Math.sin(animTime * 2.1 + i * 1.9) * 10;
    const flap = Math.sin(animTime * 11 + i * 2) * 3.2;
    const eyeCol = eyePalette[(i + 1) % eyePalette.length];

    ctx.globalAlpha = vibrant ? 0.62 : 0.52;
    ctx.fillStyle = '#0e1428';
    // Delicate scalloped curved wings
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + s * 4.5, y - 4.5 + flap, x + s * 6.5, y - 0.5 + flap);
      ctx.quadraticCurveTo(x + s * 3.5, y + 1.8 + flap * 0.4, x, y + 1);
      ctx.closePath();
      ctx.fill();
    }
    // Rounded tiny body
    ctx.beginPath();
    ctx.ellipse(x, y, 2.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    drawGlow(ctx, x, y - 0.2, vibrant ? 9 : 6, `${eyeCol}66`);
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.arc(x - 1, y - 0.2, 0.8, 0, Math.PI * 2);
    ctx.arc(x + 1, y - 0.2, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Gentle glowing fireflies (vagalumes) drifting organically across every cavern */
function drawFireflies(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  animTime: number,
  seed: number,
  fancy: boolean,
  count = 14
) {
  const isCold = biome === 'crystal_lasers' || biome === 'ice_fortress' || biome === 'mist_sanctuary';
  const glowColor = isCold ? 'rgba(103, 232, 249, 0.48)' : 'rgba(250, 240, 120, 0.5)';
  const coreColor = isCold ? '#cffafe' : '#fef9c3';

  ctx.save();
  for (let i = 0; i < count; i++) {
    const cx = 36 + ((i * 89 + seed * 43) % (CANVAS_W - 72));
    const cy = 42 + ((i * 61 + seed * 29) % (CANVAS_H - 84));
    const x = cx + Math.sin(animTime * (0.55 + (i % 3) * 0.18) + i * 1.4) * 28;
    const y = cy + Math.cos(animTime * (0.72 + (i % 4) * 0.14) + i * 2.1) * 15;
    const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(animTime * (2.6 + (i % 3) * 0.9) + i * 1.7));

    if (pulse < 0.28) continue;

    if (fancy) {
      ctx.globalAlpha = pulse * (count > 16 ? 0.92 : 0.72);
      drawGlow(ctx, x, y, (count > 16 ? 9 : 7) + pulse * 6, glowColor);
    }

    ctx.globalAlpha = pulse;
    ctx.fillStyle = coreColor;
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  ctx.restore();
}

/** Extra subtle twinkling RPG starlight glints in Vibrante mode */
function drawVibrantSparkles(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  animTime: number,
  seed: number
) {
  const color =
    biome === 'crystal_lasers' || biome === 'ice_fortress' || biome === 'mist_sanctuary'
      ? '#e0f2fe'
      : '#fef9c3';
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < 12; i++) {
    const phase = Math.sin(animTime * (2.4 + (i % 4) * 0.55) + i * 2.3 + seed);
    if (phase < 0.55) continue;
    const sx = Math.round(30 + ((i * 113 + seed * 47) % (CANVAS_W - 60)));
    const sy = Math.round(36 + ((i * 73 + seed * 31) % (CANVAS_H - 72)));
    const alpha = (phase - 0.55) / 0.45;
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillRect(sx, sy, 1, 1);
    if (alpha > 0.45) {
      ctx.fillRect(sx - 2, sy, 5, 1);
      ctx.fillRect(sx, sy - 2, 1, 5);
    }
  }
  ctx.restore();
}

function isSolidAt(tiles: TileType[][], c: number, r: number): boolean {
  if (r < 0 || r >= tiles.length || c < 0 || c >= tiles[0].length) return true;
  const t = tiles[r][c];
  return t === 1 || t === 2 || t === 7;
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  t: TileType,
  x: number,
  y: number,
  c: number,
  r: number,
  tiles: TileType[][],
  pal: BiomePalette,
  animTime: number
) {
  if (t === 1 || t === 2 || t === 7) {
    const h = hash2(c, r);
    // Dark deep mortar backing
    ctx.fillStyle = pal.mortar;
    ctx.fillRect(x, y, 16, 16);

    // Handcrafted varied cobblestone courses
    const topShift = r % 2 === 0 ? 0 : 4;
    const brickC1 = h > 65 ? pal.stoneMid : h > 30 ? pal.stoneBase : pal.stoneDark;
    const brickC2 = h < 45 ? pal.stoneMid : pal.stoneBase;

    // Upper course (y+1..y+7)
    ctx.fillStyle = brickC1;
    ctx.fillRect(x + 1, y + 1, 7 + (topShift ? 3 : 0), 6);
    ctx.fillStyle = brickC2;
    ctx.fillRect(x + 9 + (topShift ? 3 : 0), y + 1, Math.max(2, 6 - (topShift ? 3 : 0)), 6);

    // Lower course (y+9..y+15)
    ctx.fillStyle = brickC2;
    ctx.fillRect(x + 1, y + 9, 4 + (topShift ? 0 : 4), 6);
    ctx.fillStyle = brickC1;
    ctx.fillRect(x + 6 + (topShift ? 0 : 4), y + 9, Math.max(2, 9 - (topShift ? 0 : 4)), 6);

    // Crisp pixel bevel highlights on brick tops + chipped left edge
    ctx.fillStyle = pal.stoneHi;
    ctx.fillRect(x + 2, y + 1, 5, 1);
    ctx.fillRect(x + 9, y + 9, 5, 1);
    ctx.fillRect(x + 1, y + 2, 1, 4);
    ctx.fillRect(x + 1, y + 10, 1, 4);

    // Extra dense pixel micro-texture (pebbles, pits, weathered speckles)
    ctx.fillStyle = pal.stoneDark;
    ctx.fillRect(x + ((h * 3) % 11) + 2, y + 3, 2, 1);
    ctx.fillRect(x + ((h * 7) % 10) + 3, y + 12, 1, 2);
    ctx.fillStyle = pal.stoneHi;
    if (h % 3 === 0) ctx.fillRect(x + ((h * 5) % 12) + 2, y + 5, 1, 1);
    if (h % 4 === 0) ctx.fillRect(x + ((h * 2) % 10) + 4, y + 10, 1, 1);
    if (h % 5 === 0) {
      ctx.fillStyle = pal.mortar;
      ctx.fillRect(x + 4, y + 4, 2, 1);
      ctx.fillRect(x + 10, y + 13, 2, 1);
    }

    // Soften outer exposed corners so stone blocks look carved & organic instead of sharp squares
    const aboveOpen = !isSolidAt(tiles, c, r - 1);
    const leftOpen = !isSolidAt(tiles, c - 1, r);
    const rightOpen = !isSolidAt(tiles, c + 1, r);
    const belowOpen = !isSolidAt(tiles, c, r + 1);

    // Subtle soft ambient occlusion shadow right below floating ledges
    if (belowOpen) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(x, y + 16, 16, 3);
      // Occasional delicate hanging curved roots/vines beneath platforms
      if (pal.hasMossEdges && h > 58) {
        const sway = Math.sin(animTime * 1.8 + c * 0.9) * 1.5;
        ctx.save();
        ctx.strokeStyle = pal.vineColor;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 16);
        ctx.quadraticCurveTo(x + 4 + sway, y + 21, x + 5 + sway * 1.4, y + 23 + (h % 6));
        ctx.stroke();
        if (h > 78) {
          ctx.strokeStyle = pal.vineLight;
          ctx.beginPath();
          ctx.moveTo(x + 11, y + 16);
          ctx.quadraticCurveTo(x + 11 - sway, y + 20, x + 12 - sway, y + 21 + (h % 5));
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Lush hanging moss cap on top AND wrapping exposed left/right corners + tiny swaying blades!
    if (t === 2) {
      if (aboveOpen) {
        // Thick emerald overhang cap with softly rounded edges
        ctx.fillStyle = pal.mossDeep;
        ctx.fillRect(x, y, 16, 5);
        ctx.fillStyle = pal.mossMid;
        ctx.fillRect(x + (leftOpen ? 1 : 0), y - 1, 16 - (leftOpen ? 1 : 0) - (rightOpen ? 1 : 0), 4);
        ctx.fillStyle = pal.mossBright;
        ctx.fillRect(x + 1, y - 1, 14, 2);

        // Organic swaying pixel grass blades
        const gSway = Math.round(Math.sin(animTime * 2.2 + c * 1.1) * 1);
        ctx.fillStyle = pal.mossMid;
        if (h % 2 === 0) ctx.fillRect(x + 3 + gSway, y - 3, 1, 2);
        if (h % 3 === 0) ctx.fillRect(x + 11 + gSway, y - 4, 1, 3);
        ctx.fillStyle = pal.mossTip;
        if (h % 4 === 0) ctx.fillRect(x + 7 + gSway, y - 3, 1, 2);

        // Occasional tiny glowing cavern blossom/spore flower on mossy ledges
        if (h > 89) {
          ctx.fillStyle = pal.mossTip;
          ctx.fillRect(x + 5, y - 2, 2, 1);
          ctx.fillStyle = h > 95 ? '#fde047' : '#f472b6';
          ctx.fillRect(x + 5, y - 3, 2, 1);
        }

        // Bright sunlit pixel blades
        if (h % 2 === 0) {
          ctx.fillStyle = pal.mossTip;
          ctx.fillRect(x + 2, y, 3, 1);
          ctx.fillRect(x + 10, y, 2, 1);
        }
        // Jagged organic dripping moss teeth hanging down into brick
        const d1 = (h % 3) + 2;
        const d2 = ((h >> 2) % 4) + 1;
        ctx.fillStyle = pal.mossDeep;
        ctx.fillRect(x + 1, y + 4, 3, d1 + 1);
        ctx.fillRect(x + 7, y + 4, 2, d2 + 2);
        ctx.fillRect(x + 12, y + 4, 3, d1);
        ctx.fillStyle = pal.mossMid;
        ctx.fillRect(x + 1, y + 4, 2, d1);
        ctx.fillRect(x + 7, y + 4, 1, d2 + 1);
        ctx.fillRect(x + 12, y + 4, 2, d1 - 1);
      }

      // Wrap lush moss down exposed side walls
      if (pal.hasMossEdges && leftOpen) {
        ctx.fillStyle = pal.mossDeep;
        ctx.fillRect(x, y, 3, 12 + (h % 4));
        ctx.fillStyle = pal.mossMid;
        ctx.fillRect(x, y, 2, 8 + (h % 5));
        ctx.fillStyle = pal.mossBright;
        ctx.fillRect(x, y + 1, 1, 5);
      }
      if (pal.hasMossEdges && rightOpen) {
        ctx.fillStyle = pal.mossDeep;
        ctx.fillRect(x + 13, y, 3, 12 + (h % 4));
        ctx.fillStyle = pal.mossMid;
        ctx.fillRect(x + 14, y, 2, 8 + (h % 5));
        ctx.fillStyle = pal.mossBright;
        ctx.fillRect(x + 15, y + 1, 1, 5);
      }
      if (pal.hasMossEdges && belowOpen && !aboveOpen && h > 65) {
        ctx.fillStyle = pal.mossDeep;
        ctx.fillRect(x + 2, y + 14, 4, 2);
        ctx.fillRect(x + 10, y + 13, 3, 3);
      }
    } else if (aboveOpen) {
      // Crisp top stone rim highlight for non-moss stone tiles so platforms stand out cleanly
      ctx.fillStyle = pal.stoneHi;
      ctx.fillRect(x + (leftOpen ? 1 : 0), y, 16 - (leftOpen ? 1 : 0) - (rightOpen ? 1 : 0), 1);
    }

    // Subtle rounded-corner carving on exposed outer corners for less boxy silhouette
    ctx.fillStyle = pal.bgBot;
    if (aboveOpen && leftOpen) ctx.fillRect(x, y, 1, 1);
    if (aboveOpen && rightOpen) ctx.fillRect(x + 15, y, 1, 1);
    if (belowOpen && leftOpen) ctx.fillRect(x, y + 15, 1, 1);
    if (belowOpen && rightOpen) ctx.fillRect(x + 15, y + 15, 1, 1);
  } else if (t === 3) {
    // Rich beveled wooden/stone ledge
    ctx.fillStyle = '#090608';
    ctx.fillRect(x, y, 16, 7);
    ctx.fillStyle = pal.platformShade;
    ctx.fillRect(x + 1, y + 4, 14, 2);
    ctx.fillStyle = pal.platform;
    ctx.fillRect(x + 1, y + 1, 14, 4);
    ctx.fillStyle = pal.platformHi;
    ctx.fillRect(x + 2, y + 1, 12, 1);
    // Plank notch
    ctx.fillStyle = '#090608';
    ctx.fillRect(x + 7, y + 1, 1, 4);
  } else if (t === 4) {
    // Sturdy dark-outlined wooden ladder
    ctx.fillStyle = '#1c0e04';
    ctx.fillRect(x + 2, y, 3, 16);
    ctx.fillRect(x + 11, y, 3, 16);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x + 3, y, 1, 16);
    ctx.fillRect(x + 12, y, 1, 16);
    for (let ry = 2; ry < 16; ry += 5) {
      ctx.fillStyle = '#3b1806';
      ctx.fillRect(x + 3, y + ry, 10, 3);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x + 4, y + ry, 8, 2);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x + 4, y + ry, 8, 1);
    }
  } else if (t === 5) {
    // Crisp conical metallic floor spikes (exact look from user's screenshot!)
    for (let sx = 0; sx < 16; sx += 8) {
      ctx.fillStyle = '#090b14';
      ctx.fillRect(x + sx, y + 13, 8, 3);
      ctx.beginPath();
      ctx.moveTo(x + sx, y + 15);
      ctx.lineTo(x + sx + 4, y + 2);
      ctx.lineTo(x + sx + 8, y + 15);
      ctx.fill();

      // Left lit steel facet
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(x + sx + 1, y + 14);
      ctx.lineTo(x + sx + 4, y + 4);
      ctx.lineTo(x + sx + 4, y + 14);
      ctx.fill();

      // Right shaded steel facet
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(x + sx + 4, y + 4);
      ctx.lineTo(x + sx + 7, y + 14);
      ctx.lineTo(x + sx + 4, y + 14);
      ctx.fill();
    }
  } else if (t === 6) {
    // Glowing cyan rune jump pad
    const pulse = Math.sin(animTime * 8) * 1.5;
    ctx.fillStyle = '#082f49';
    ctx.fillRect(x, y + 6, 16, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(x + 1, y + 7, 14, 7);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(x + 2, y + 5, 12, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 2 - pulse);
    ctx.lineTo(x + 8, y - 3 - pulse);
    ctx.lineTo(x + 12, y + 2 - pulse);
    ctx.fill();
  }
}

function drawLaser(
  ctx: CanvasRenderingContext2D,
  laser: LaserDef,
  active: boolean,
  animTime: number
) {
  const x1 = laser.tx1 * TILE_SIZE + 8;
  const y1 = laser.ty1 * TILE_SIZE + 8;
  const x2 = laser.tx2 * TILE_SIZE + 8;
  const y2 = laser.ty2 * TILE_SIZE + 8;

  ctx.fillStyle = '#334155';
  ctx.fillRect(x1 - 4, y1 - 4, 8, 8);
  ctx.fillRect(x2 - 4, y2 - 4, 8, 8);
  ctx.fillStyle = active ? '#ef4444' : '#64748b';
  ctx.fillRect(x1 - 2, y1 - 2, 4, 4);
  ctx.fillRect(x2 - 2, y2 - 2, 4, 4);

  if (active) {
    const pulse = 1 + Math.sin(animTime * 40) * 0.5;
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.lineWidth = 6 + pulse;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.18)';
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }
}
