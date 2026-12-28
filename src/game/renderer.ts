import {
  BiomeId,
  CANVAS_H,
  CANVAS_W,
  EnemyState,
  FloatingText,
  HeroState,
  LaserDef,
  LevelDef,
  Particle,
  PickupState,
  Projectile,
  TILE_SIZE,
  TileType,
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
  backWall: string;
  brickLine: string;
  stoneBase: string;
  stoneHi: string;
  stoneShade: string;
  topAccent: string;
  topHighlight: string;
  platform: string;
  platformShade: string;
  dustColor: string;
  ambientGlow: string;
}

const BIOME_PALETTES: Record<BiomeId, BiomePalette> = {
  moss_cave: {
    bgTop: '#161124',
    bgBot: '#0f0c18',
    backWall: '#211932',
    brickLine: '#150f22',
    stoneBase: '#332945',
    stoneHi: '#4a3d63',
    stoneShade: '#1f182c',
    topAccent: '#22c55e',
    topHighlight: '#86efac',
    platform: '#78350f',
    platformShade: '#451a03',
    dustColor: '#86efac',
    ambientGlow: 'rgba(34, 197, 94, 0.06)',
  },
  gem_labyrinth: {
    bgTop: '#131624',
    bgBot: '#0c0e18',
    backWall: '#1d2236',
    brickLine: '#121523',
    stoneBase: '#2d354f',
    stoneHi: '#414c70',
    stoneShade: '#1b2032',
    topAccent: '#4ade80',
    topHighlight: '#bbf7d0',
    platform: '#92400e',
    platformShade: '#451a03',
    dustColor: '#fde047',
    ambientGlow: 'rgba(74, 222, 128, 0.05)',
  },
  cage_dungeon: {
    bgTop: '#121926',
    bgBot: '#0b1019',
    backWall: '#1b2436',
    brickLine: '#111827',
    stoneBase: '#334155',
    stoneHi: '#475569',
    stoneShade: '#1e293b',
    topAccent: '#64748b',
    topHighlight: '#cbd5e1',
    platform: '#7c2d12',
    platformShade: '#431407',
    dustColor: '#cbd5e1',
    ambientGlow: 'rgba(56, 189, 248, 0.05)',
  },
  moss_crypt: {
    bgTop: '#161b18',
    bgBot: '#0c100d',
    backWall: '#202723',
    brickLine: '#141916',
    stoneBase: '#3b423c',
    stoneHi: '#525c53',
    stoneShade: '#252b26',
    topAccent: '#65a30d',
    topHighlight: '#bef264',
    platform: '#78350f',
    platformShade: '#451a03',
    dustColor: '#d9f99d',
    ambientGlow: 'rgba(132, 204, 22, 0.06)',
  },
  labyrinth_hall: {
    bgTop: '#1c1d24',
    bgBot: '#121319',
    backWall: '#2b2d38',
    brickLine: '#191a21',
    stoneBase: '#424552',
    stoneHi: '#5b5f70',
    stoneShade: '#2b2d36',
    topAccent: '#65a30d',
    topHighlight: '#a3e635',
    platform: '#713f12',
    platformShade: '#422006',
    dustColor: '#fef08a',
    ambientGlow: 'rgba(250, 204, 21, 0.05)',
  },
  crystal_lasers: {
    bgTop: '#0d1a2e',
    bgBot: '#08111e',
    backWall: '#122642',
    brickLine: '#0b182a',
    stoneBase: '#1e3a5f',
    stoneHi: '#33598a',
    stoneShade: '#13253e',
    topAccent: '#0ea5e9',
    topHighlight: '#7dd3fc',
    platform: '#475569',
    platformShade: '#1e293b',
    dustColor: '#7dd3fc',
    ambientGlow: 'rgba(14, 165, 233, 0.08)',
  },
  ice_fortress: {
    bgTop: '#0c1528',
    bgBot: '#070d1a',
    backWall: '#13203b',
    brickLine: '#0a1224',
    stoneBase: '#25395c',
    stoneHi: '#3b5787',
    stoneShade: '#18253d',
    topAccent: '#38bdf8',
    topHighlight: '#e0f2fe',
    platform: '#64748b',
    platformShade: '#334155',
    dustColor: '#bae6fd',
    ambientGlow: 'rgba(56, 189, 248, 0.08)',
  },
  mist_sanctuary: {
    bgTop: '#13202d',
    bgBot: '#0b141d',
    backWall: '#1d2f42',
    brickLine: '#121f2c',
    stoneBase: '#33485c',
    stoneHi: '#4b6882',
    stoneShade: '#202e3c',
    topAccent: '#22d3ee',
    topHighlight: '#a5f3fc',
    platform: '#475569',
    platformShade: '#1e293b',
    dustColor: '#a5f3fc',
    ambientGlow: 'rgba(34, 211, 238, 0.06)',
  },
  amber_catacomb: {
    bgTop: '#131d21',
    bgBot: '#0a1114',
    backWall: '#1d2c32',
    brickLine: '#121c20',
    stoneBase: '#36454c',
    stoneHi: '#51666f',
    stoneShade: '#222c30',
    topAccent: '#d97706',
    topHighlight: '#fcd34d',
    platform: '#92400e',
    platformShade: '#451a03',
    dustColor: '#fde68a',
    ambientGlow: 'rgba(245, 158, 11, 0.06)',
  },
  portal_boss: {
    bgTop: '#241914',
    bgBot: '#140d0a',
    backWall: '#36261e',
    brickLine: '#211611',
    stoneBase: '#574035',
    stoneHi: '#785a4a',
    stoneShade: '#36261e',
    topAccent: '#d97706',
    topHighlight: '#fde68a',
    platform: '#78350f',
    platformShade: '#451a03',
    dustColor: '#fed7aa',
    ambientGlow: 'rgba(249, 115, 22, 0.08)',
  },
};

export interface RenderState {
  level: LevelDef;
  tiles: TileType[][];
  hero: HeroState;
  enemies: EnemyState[];
  pickups: PickupState[];
  projectiles: Projectile[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  portalOpen: boolean;
  animTime: number;
  shakeX: number;
  shakeY: number;
  laserActiveFlags: boolean[];
}

export function renderGame(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { level, tiles, hero, enemies, pickups, projectiles, particles, floatingTexts, portalOpen, animTime } = state;
  const pal = BIOME_PALETTES[level.biome];

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(state.shakeX), Math.round(state.shakeY));

  // 1. Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bgGrad.addColorStop(0, pal.bgTop);
  bgGrad.addColorStop(1, pal.bgBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(-10, -10, CANVAS_W + 20, CANVAS_H + 20);

  // 2. Biome-specific carved background motif
  drawBackgroundMotif(ctx, level.biome, pal, animTime);

  // 3. Soft floating ambient dust / cave motes
  drawAmbientMotes(ctx, pal.dustColor, animTime, level.id);

  // 4. Back Props (behind tiles/actors: cages, bars, banners, gravestones, vines)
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

  // 5. Tiles
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const t = tiles[r][c];
      if (t === 0) continue;
      const tx = c * TILE_SIZE;
      const ty = r * TILE_SIZE;
      drawTile(ctx, t, tx, ty, c, r, tiles, pal, animTime);
    }
  }

  // 6. Foreground Props (torches, mushrooms, skulls, crystals, crates, braziers)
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
      // Warm light halo for torches/braziers/crystals
      if (p.type === 'torch' || p.type === 'brazier') {
        const fl = 28 + Math.sin(animTime * 14 + p.tx) * 4;
        drawGlow(ctx, p.tx * TILE_SIZE + 8, p.ty * TILE_SIZE + 6, fl, 'rgba(251, 146, 60, 0.22)');
      } else if (p.type === 'crystal_blue' || p.type === 'crystal_cyan') {
        drawGlow(ctx, p.tx * TILE_SIZE + 8, p.ty * TILE_SIZE + 8, 28, 'rgba(56, 189, 248, 0.2)');
      }
    }
  }

  // 7. Exit Portal
  const px = level.portalPos.tx * TILE_SIZE + 8;
  const py = (level.portalPos.ty + 1) * TILE_SIZE;
  drawPortal(ctx, px, py, portalOpen, level.id === 10, animTime);

  // Subtle floating arrow pointing to unlocked portal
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
      const active = state.laserActiveFlags[i];
      drawLaser(ctx, laser, active, animTime);
    });
  }

  // 9. Pickups
  for (const item of pickups) {
    if (item.collected) continue;
    drawPickup(ctx, item.type, item.x, item.y, animTime, item.bobOffset, item.opened);
    if (item.type === 'gem_blue' || item.type === 'gem_green' || item.type === 'gem_red' || item.type === 'star') {
      const col =
        item.type === 'gem_blue'
          ? 'rgba(56,189,248,0.16)'
          : item.type === 'gem_green'
          ? 'rgba(16,185,129,0.16)'
          : item.type === 'gem_red'
          ? 'rgba(239,68,68,0.16)'
          : 'rgba(250,204,21,0.22)';
      drawGlow(ctx, item.x + 8, item.y + 8, 16, col);
    }
  }

  // 10. Enemies + mini HP bars
  for (const e of enemies) {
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
      e.telegraphTimer
    );

    // Compact HP bar above non-boss damaged enemies (or always subtle like Image 1!)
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
    hero.animTime
  );

  // Subtle warm torch/aura glow around our red-hooded hero
  drawGlow(ctx, hero.x + 7, hero.y + 8, 30, 'rgba(251, 191, 36, 0.08)');

  // Sword slash arc
  if (hero.attackTimer > 0) {
    const progress = 1 - hero.attackTimer / 0.16;
    drawSlashArc(ctx, hero.x, hero.y, hero.facing, progress);
  }

  // 12. Projectiles
  for (const pr of projectiles) {
    if (pr.kind === 'fire') {
      drawGlow(ctx, pr.x, pr.y, 16, 'rgba(249,115,22,0.45)');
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
      drawGlow(ctx, pr.x, pr.y, 15, 'rgba(56,189,248,0.45)');
      const dir = pr.vx >= 0 ? 1 : -1;
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(pr.x - 6, pr.y - 3, 12, 6);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(pr.x - 4, pr.y - 2, 8, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pr.x + dir * 2, pr.y - 1, 4, 2);
    } else if (pr.kind === 'enemy_orb') {
      drawGlow(ctx, pr.x, pr.y, 12, 'rgba(168,85,247,0.4)');
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0abfc';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r - 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.kind === 'enemy_ember') {
      drawGlow(ctx, pr.x, pr.y, 10, 'rgba(239,68,68,0.38)');
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(pr.x - 1.5, pr.y - 1.5, 3, 3);
    } else if (pr.kind === 'ice_bolt') {
      drawGlow(ctx, pr.x, pr.y, 11, 'rgba(56,189,248,0.38)');
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(pr.x - 1, pr.y - 1, 2, 2);
    } else if (pr.kind === 'shockwave') {
      drawGlow(ctx, pr.x, pr.y, 14, 'rgba(249,115,22,0.45)');
      ctx.fillStyle = '#b45309';
      ctx.fillRect(pr.x - 5, pr.y - 6, 10, 10);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(pr.x - 3, pr.y - 4, 6, 6);
    }
  }

  // 13. Particles
  for (const pt of particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.round(pt.size), Math.round(pt.size));
  }
  ctx.globalAlpha = 1;

  // 14. Floating damage / RPG text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ft of floatingTexts) {
    const a = Math.min(1, (ft.life / ft.maxLife) * 1.4);
    ctx.globalAlpha = a;
    const size = Math.round(8 * (ft.scale || 1));
    ctx.font = `bold ${size}px "Press Start 2P", monospace`;
    ctx.fillStyle = '#090b10';
    ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
  }
  ctx.globalAlpha = 1;

  // 15. Subtle vignette for cozy cave atmosphere
  const vig = ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H / 2, 160, CANVAS_W / 2, CANVAS_H / 2, 420);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.restore();
}

function drawGlow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackgroundMotif(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  pal: BiomePalette,
  animTime: number
) {
  // Subtle brick wall courses across cavern interior
  ctx.fillStyle = pal.backWall;
  for (let y = 16; y < CANVAS_H - 32; y += 32) {
    for (let x = 16; x < CANVAS_W - 16; x += 64) {
      const off = ((y / 32) % 2) * 32;
      if ((x + y) % 96 !== 0) {
        ctx.fillRect(x + off - 16, y, 28, 12);
      }
    }
  }

  // Biome-specific signature landmark!
  if (biome === 'labyrinth_hall') {
    // Monumental carved maze relief wall in center (Fase 5!)
    ctx.fillStyle = '#1b1d26';
    ctx.fillRect(216, 80, 208, 176);
    ctx.strokeStyle = '#4c5163';
    ctx.lineWidth = 3;
    ctx.strokeRect(218, 82, 204, 172);
    // Maze pattern lines
    ctx.fillStyle = '#3f4354';
    for (let i = 0; i < 6; i++) {
      const ox = 232 + i * 30;
      ctx.fillRect(ox, 94, 4, 140);
      ctx.fillRect(ox - 10, 110 + (i % 3) * 38, 22, 4);
    }
    for (let j = 0; j < 5; j++) {
      ctx.fillRect(230 + (j % 2) * 32, 102 + j * 30, 120, 4);
    }
  } else if (biome === 'portal_boss') {
    // Grand cathedral pillars & warm arched cave mouth (Fase 10!)
    ctx.fillStyle = '#1c120d';
    ctx.beginPath();
    ctx.arc(320, 260, 240, Math.PI, 0);
    ctx.lineTo(560, 320);
    ctx.lineTo(80, 320);
    ctx.closePath();
    ctx.fill();

    // Classical stone pillars flanking the portal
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

    // Subtle energy haze radiating from center
    const pulse = Math.sin(animTime * 2) * 14;
    drawGlow(ctx, 320, 250, 130 + pulse, 'rgba(56, 189, 248, 0.14)');
  } else if (biome === 'moss_crypt') {
    // Eerie misty cave arch behind crypt
    ctx.fillStyle = '#0e1410';
    ctx.beginPath();
    ctx.arc(320, 280, 210, Math.PI, 0);
    ctx.lineTo(530, 310);
    ctx.lineTo(110, 310);
    ctx.closePath();
    ctx.fill();
  } else if (biome === 'crystal_lasers' || biome === 'ice_fortress') {
    // Faint glowing crystal veins in background
    ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.fillRect(100, 32, 3, 260);
    ctx.fillRect(320, 16, 3, 280);
    ctx.fillRect(520, 48, 3, 250);
  }
}

function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  color: string,
  animTime: number,
  seed: number
) {
  ctx.fillStyle = color;
  for (let i = 0; i < 16; i++) {
    const base = (i * 97 + seed * 31) % 600;
    const x = 20 + ((base + Math.sin(animTime * 0.6 + i) * 18) % (CANVAS_W - 40));
    const y = 24 + (((i * 53 + animTime * (7 + (i % 4) * 2)) % (CANVAS_H - 60)));
    ctx.globalAlpha = 0.22 + Math.sin(animTime * 2.4 + i) * 0.14;
    ctx.fillRect(Math.round(x), Math.round(CANVAS_H - 20 - y), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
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
    // Base solid brick
    ctx.fillStyle = pal.stoneShade;
    ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = pal.stoneBase;
    ctx.fillRect(x + 1, y + 1, 14, 14);
    // Subtle brick split & highlight
    ctx.fillStyle = pal.stoneShade;
    ctx.fillRect(x, y + 8, 16, 1);
    const vSplit = (r % 2 === 0 ? 7 : 11);
    ctx.fillRect(x + vSplit, y, 1, 8);
    ctx.fillRect(x + ((vSplit + 8) % 16), y + 8, 1, 8);
    ctx.fillStyle = pal.stoneHi;
    ctx.fillRect(x + 1, y + 1, 6, 1);
    ctx.fillRect(x + 9, y + 9, 5, 1);

    // Moss / Ice / Gold top cap when exposed above
    const aboveEmpty = r === 0 || (tiles[r - 1][c] !== 1 && tiles[r - 1][c] !== 2 && tiles[r - 1][c] !== 7);
    if (t === 2 && aboveEmpty) {
      ctx.fillStyle = pal.topAccent;
      ctx.fillRect(x, y, 16, 4);
      ctx.fillStyle = pal.topHighlight;
      ctx.fillRect(x + 1, y, 14, 2);
      // Hanging tufts
      const tuft = (c * 5) % 3;
      ctx.fillRect(x + 2 + tuft, y + 4, 2, 2);
      ctx.fillRect(x + 10 - tuft, y + 4, 3, 2);
      if ((c + r) % 3 === 0) {
        ctx.fillStyle = pal.topAccent;
        ctx.fillRect(x + 6, y + 4, 2, 3);
      }
    }
  } else if (t === 3) {
    // One-way wooden / stone ledge
    ctx.fillStyle = '#0f0a06';
    ctx.fillRect(x, y, 16, 6);
    ctx.fillStyle = pal.platform;
    ctx.fillRect(x + 1, y + 1, 14, 4);
    ctx.fillStyle = pal.platformShade;
    ctx.fillRect(x + 1, y + 4, 14, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 2, y + 1, 12, 1);
  } else if (t === 4) {
    // Climbable wooden ladder
    ctx.fillStyle = '#291506';
    ctx.fillRect(x + 2, y, 3, 16);
    ctx.fillRect(x + 11, y, 3, 16);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(x + 3, y, 1, 16);
    ctx.fillRect(x + 12, y, 1, 16);
    // Rungs
    for (let ry = 2; ry < 16; ry += 5) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x + 3, y + ry, 10, 3);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(x + 4, y + ry, 8, 2);
    }
  } else if (t === 5) {
    // Floor spikes
    for (let sx = 0; sx < 16; sx += 8) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(x + sx, y + 16);
      ctx.lineTo(x + sx + 4, y + 4);
      ctx.lineTo(x + sx + 8, y + 16);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(x + sx + 1, y + 16);
      ctx.lineTo(x + sx + 4, y + 6);
      ctx.lineTo(x + sx + 7, y + 16);
      ctx.fill();

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x + sx + 3, y + 7, 1, 6);
    }
  } else if (t === 6) {
    // Cyan rune jump pad (launches hero upward!)
    const pulse = Math.sin(animTime * 8) * 1.5;
    ctx.fillStyle = '#082f49';
    ctx.fillRect(x, y + 6, 16, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(x + 1, y + 7, 14, 7);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(x + 2, y + 5, 12, 3);
    // Upward energy chevron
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

  // Emitter caps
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
    // Faint telegraph warning line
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
