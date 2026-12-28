import { EnemyType, PickupType, PropType } from './types';

// Crisp procedural pixel-art drawing utilities with dark RPG outlines
function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  walkFrame: number,
  state: 'idle' | 'run' | 'jump' | 'climb' | 'attack',
  hurtFlash: boolean,
  shieldActive: boolean,
  shieldFlash: number,
  animTime: number
) {
  ctx.save();
  ctx.translate(Math.round(x + 7), Math.round(y + 16));
  ctx.scale(facing, 1);

  const bob = state === 'run' ? (walkFrame % 2 === 0 ? -1 : 0) : Math.sin(animTime * 4) > 0.6 ? -1 : 0;
  const cloakWave = Math.sin(animTime * 10) * (state === 'run' ? 2 : 0.7);

  // Drop shadow on ground
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-5, -1, 10, 2);

  const hoodDark = hurtFlash ? '#ffffff' : '#4a1116';
  const hoodMid = hurtFlash ? '#ffffff' : '#822026';
  const hoodBright = hurtFlash ? '#ffffff' : '#a83238';
  const robeInner = hurtFlash ? '#ffffff' : '#18141c';
  const robeShade = hurtFlash ? '#ffffff' : '#5e161b';

  // Flowing deep crimson cloak back
  px(ctx, -7 - (cloakWave > 0 ? 1 : 0), -10 + bob, 4, 9, '#12080c');
  px(ctx, -6 - (cloakWave > 0 ? 1 : 0), -9 + bob, 3, 7, hoodDark);
  px(ctx, -5, -8 + bob, 2, 5, robeShade);

  // Dark boots peeking beneath cloak
  const legOffset = state === 'run' ? (walkFrame % 2 === 0 ? 2 : -1) : state === 'jump' ? 2 : 0;
  px(ctx, -4, -3, 3, 3, '#0e0a12');
  px(ctx, 1, -3 - (legOffset > 0 ? 1 : 0), 3, 3, '#0e0a12');
  px(ctx, -3, -2, 2, 2, '#2d2633');
  px(ctx, 1, -2 - (legOffset > 0 ? 1 : 0), 2, 2, '#2d2633');

  // Thick outlined torso cloak
  px(ctx, -6, -10 + bob, 11, 8, '#12080c');
  // Outer crimson robe flaps
  px(ctx, -5, -9 + bob, 9, 7, robeShade);
  px(ctx, -4, -9 + bob, 7, 6, hoodMid);
  // Dark shadowed inner robe panel (just like reference!)
  px(ctx, -1, -9 + bob, 3, 7, robeInner);
  px(ctx, 0, -8 + bob, 1, 5, '#2b2633');
  // Black gloved hand sleeve
  px(ctx, 2, -8 + bob, 3, 3, '#0e0a12');
  px(ctx, 3, -7 + bob, 2, 2, '#27222c');

  // Shoulder mantle highlight
  px(ctx, -4, -9 + bob, 7, 1, hoodBright);

  // Pointed Crimson Hood (faithful to sprite sheet!)
  px(ctx, -6, -16 + bob, 11, 7, '#12080c');
  px(ctx, -5, -15 + bob, 9, 6, hoodMid);
  px(ctx, -4, -15 + bob, 6, 2, hoodBright);
  px(ctx, -5, -12 + bob, 3, 3, hoodDark);
  // Hood back tip
  px(ctx, -7, -14 + bob, 2, 2, '#12080c');
  px(ctx, -6, -13 + bob, 1, 1, hoodDark);

  // Pure shadowy black hood interior (mysterious face from reference!)
  px(ctx, -1, -13 + bob, 4, 4, '#09060d');
  px(ctx, 0, -12 + bob, 3, 3, '#0f0c14');
  // Subtle shadowy brow glint
  px(ctx, 0, -12 + bob, 1, 1, '#1e1926');

  // Staff / Blade carried in dark gloved hand
  if (state === 'attack') {
    // Extended sword/blade slash
    px(ctx, 3, -9 + bob, 10, 2, '#e2e8f0');
    px(ctx, 12, -9 + bob, 2, 1, '#ffffff');
    px(ctx, 2, -10 + bob, 2, 4, '#fbbf24');
  } else if (state !== 'climb') {
    // Carried dark iron rune sword
    px(ctx, 3, -10 + bob, 2, 7, '#451a03');
    px(ctx, 3, -11 + bob, 2, 1, '#f59e0b');
    px(ctx, 3, -15 + bob, 2, 4, '#cbd5e1');
    px(ctx, 4, -15 + bob, 1, 4, '#ffffff');
  }

  // Active magic shield barrier (Escudo)
  if (shieldActive) {
    const pulse = Math.sin(animTime * 22) * 0.15 + 0.85;
    ctx.save();
    ctx.globalAlpha = shieldFlash > 0 ? 1 : 0.72 * pulse;
    ctx.strokeStyle = shieldFlash > 0 ? '#fef08a' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, -8 + bob, 10, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(4, -8 + bob, 8.5, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();

    // Inner rune shimmer
    ctx.fillStyle = shieldFlash > 0 ? 'rgba(254,240,138,0.35)' : 'rgba(56,189,248,0.22)';
    ctx.beginPath();
    ctx.arc(4, -8 + bob, 9, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function drawSlashArc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  progress: number // 0 -> 1
) {
  ctx.save();
  ctx.translate(Math.round(x + 7), Math.round(y + 8));
  ctx.scale(facing, 1);

  const alpha = Math.max(0, 1 - progress * 1.15);
  const startA = -1.25 + progress * 0.5;
  const endA = 1.15 - (1 - progress) * 0.9;

  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 6 * (1 - progress * 0.5);
  ctx.beginPath();
  ctx.arc(4, 0, 16, startA, endA);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(5, 0, 17, startA + 0.1, endA);
  ctx.stroke();

  ctx.restore();
}

export function drawEnemy(
  ctx: CanvasRenderingContext2D,
  type: EnemyType,
  x: number,
  y: number,
  w: number,
  h: number,
  facing: 1 | -1,
  animTime: number,
  hurtFlash: boolean,
  frozen: boolean,
  burning: boolean,
  telegraph: number
) {
  ctx.save();
  const cx = Math.round(x + w / 2);
  const cy = Math.round(y + h);
  ctx.translate(cx, cy);
  ctx.scale(facing, 1);

  const f = (c: string) => (hurtFlash ? '#ffffff' : c);
  const bob = Math.sin(animTime * 6) > 0.2 ? -1 : 0;
  const wing = Math.sin(animTime * 16) > 0 ? -2 : 2;

  switch (type) {
    case 'imp': {
      // Red winged demon
      px(ctx, -9, -12 + wing, 5, 4, '#240710');
      px(ctx, -8, -11 + wing, 4, 2, f('#991b1b'));
      px(ctx, 4, -12 + wing, 5, 4, '#240710');
      px(ctx, 4, -11 + wing, 4, 2, f('#991b1b'));
      // Body & head
      px(ctx, -5, -13 + bob, 10, 10, '#1a060b');
      px(ctx, -4, -12 + bob, 8, 8, f('#dc2626'));
      px(ctx, -3, -12 + bob, 6, 3, f('#ef4444'));
      // Horns
      px(ctx, -4, -15 + bob, 2, 3, f('#f8fafc'));
      px(ctx, 2, -15 + bob, 2, 3, f('#f8fafc'));
      // Eyes
      px(ctx, -2, -10 + bob, 2, 2, '#fef08a');
      px(ctx, 1, -10 + bob, 2, 2, '#fef08a');
      // Feet
      px(ctx, -4, -3 + bob, 2, 2, f('#7f1d1d'));
      px(ctx, 2, -3 + bob, 2, 2, f('#7f1d1d'));
      // Tail
      px(ctx, -8, -5 + bob, 3, 2, f('#dc2626'));
      break;
    }

    case 'skeleton': {
      // Bone warrior with sword
      px(ctx, -4, -16 + bob, 8, 6, '#14141f');
      px(ctx, -3, -15 + bob, 6, 4, f('#e2e8f0'));
      px(ctx, -2, -13 + bob, 2, 2, '#0f172a');
      px(ctx, 1, -13 + bob, 2, 2, '#0f172a');
      // Jaw
      px(ctx, -2, -11 + bob, 4, 1, f('#cbd5e1'));
      // Spine & ribs
      px(ctx, -3, -9 + bob, 6, 5, '#14141f');
      px(ctx, -2, -9 + bob, 4, 1, f('#f1f5f9'));
      px(ctx, -2, -7 + bob, 4, 1, f('#cbd5e1'));
      px(ctx, -1, -5 + bob, 2, 2, f('#94a3b8'));
      // Legs
      const step = Math.sin(animTime * 9) > 0 ? 1 : 0;
      px(ctx, -3, -4, 2, 4, f('#e2e8f0'));
      px(ctx, 1, -4 - step, 2, 4, f('#e2e8f0'));
      // Sword
      px(ctx, 3, -9 + bob, 6, 2, f('#94a3b8'));
      px(ctx, 7, -10 + bob, 2, 1, f('#f8fafc'));
      px(ctx, 3, -11 + bob, 1, 5, f('#64748b'));
      break;
    }

    case 'bat': {
      const fl = Math.sin(animTime * 20) * 3;
      // Wings
      px(ctx, -9, -11 + fl, 6, 5, '#120822');
      px(ctx, -8, -10 + fl, 4, 3, f('#7e22ce'));
      px(ctx, 3, -11 + fl, 6, 5, '#120822');
      px(ctx, 4, -10 + fl, 4, 3, f('#7e22ce'));
      // Body
      px(ctx, -4, -12, 8, 7, '#0f071a');
      px(ctx, -3, -11, 6, 5, f('#581c87'));
      // Ears
      px(ctx, -3, -14, 2, 2, f('#7e22ce'));
      px(ctx, 1, -14, 2, 2, f('#7e22ce'));
      // Eyes
      px(ctx, -2, -10, 1, 1, '#fca5a5');
      px(ctx, 1, -10, 1, 1, '#fca5a5');
      break;
    }

    case 'goblin': {
      // Green goblin spearman
      px(ctx, -5, -14 + bob, 10, 7, '#0e170e');
      px(ctx, -4, -13 + bob, 8, 5, f('#4d7c0f'));
      px(ctx, -3, -13 + bob, 6, 2, f('#84cc16'));
      // Pointy ears
      px(ctx, -7, -12 + bob, 3, 2, f('#65a30d'));
      px(ctx, 4, -12 + bob, 3, 2, f('#65a30d'));
      // Eyes
      px(ctx, -1, -11 + bob, 2, 2, '#facc15');
      px(ctx, 2, -11 + bob, 2, 2, '#facc15');
      // Tunic
      px(ctx, -4, -7 + bob, 8, 5, f('#713f12'));
      px(ctx, -3, -3, 2, 3, f('#3f6212'));
      px(ctx, 1, -3, 2, 3, f('#3f6212'));
      // Spear
      px(ctx, 2, -8 + bob, 9, 1, '#92400e');
      px(ctx, 10, -9 + bob, 3, 3, f('#e2e8f0'));
      break;
    }

    case 'flaming_skull': {
      const fFlick = Math.sin(animTime * 22) > 0 ? 1 : -1;
      // Outer flame aura
      px(ctx, -7, -17 + fFlick, 14, 12, 'rgba(249,115,22,0.45)');
      px(ctx, -5, -19 + fFlick, 10, 5, f('#fb923c'));
      px(ctx, -3, -21 - fFlick, 6, 4, f('#facc15'));
      // Skull
      px(ctx, -5, -13 + bob, 10, 9, '#1f0d06');
      px(ctx, -4, -12 + bob, 8, 7, f('#fef3c7'));
      px(ctx, -3, -10 + bob, 2, 2, '#ef4444');
      px(ctx, 1, -10 + bob, 2, 2, '#ef4444');
      // Teeth
      px(ctx, -3, -6 + bob, 6, 1, '#78350f');
      px(ctx, -2, -6 + bob, 1, 1, '#fef3c7');
      px(ctx, 0, -6 + bob, 1, 1, '#fef3c7');
      px(ctx, 2, -6 + bob, 1, 1, '#fef3c7');
      break;
    }

    case 'knight': {
      // Heavy armored shield knight
      px(ctx, -6, -18 + bob, 12, 16, '#0f172a');
      // Plume
      px(ctx, -3, -21 + bob, 5, 3, f('#ef4444'));
      // Helmet
      px(ctx, -5, -17 + bob, 10, 7, f('#94a3b8'));
      px(ctx, -4, -16 + bob, 8, 2, f('#e2e8f0'));
      px(ctx, 0, -14 + bob, 4, 2, '#020617');
      px(ctx, 1, -14 + bob, 2, 1, '#38bdf8');
      // Armor body
      px(ctx, -5, -10 + bob, 10, 7, f('#64748b'));
      px(ctx, -4, -9 + bob, 8, 2, f('#cbd5e1'));
      // Legs
      px(ctx, -4, -3, 3, 3, f('#475569'));
      px(ctx, 1, -3, 3, 3, f('#475569'));
      // Tower Shield in front
      px(ctx, 3, -12 + bob, 5, 9, '#0f172a');
      px(ctx, 4, -11 + bob, 3, 7, f('#cbd5e1'));
      px(ctx, 5, -10 + bob, 1, 5, f('#f59e0b'));
      break;
    }

    case 'minotaur': {
      // Horned axe brute
      px(ctx, -9, -22 + bob, 18, 20, '#140c08');
      // Horns
      px(ctx, -8, -24 + bob, 4, 3, f('#f8fafc'));
      px(ctx, 4, -24 + bob, 4, 3, f('#f8fafc'));
      // Head
      px(ctx, -6, -21 + bob, 12, 7, f('#7c2d12'));
      px(ctx, -4, -18 + bob, 2, 2, '#facc15');
      px(ctx, 2, -18 + bob, 2, 2, '#facc15');
      // Snout ring
      px(ctx, -2, -15 + bob, 4, 2, f('#f59e0b'));
      // Huge muscular chest
      px(ctx, -8, -14 + bob, 16, 10, f('#9a3412'));
      px(ctx, -6, -13 + bob, 12, 4, f('#c2410c'));
      // Legs
      px(ctx, -6, -4, 4, 4, f('#5c2412'));
      px(ctx, 2, -4, 4, 4, f('#5c2412'));
      // Battle axe
      const swing = telegraph > 0 ? -4 : 0;
      px(ctx, 7, -18 + swing, 2, 16, '#78350f');
      px(ctx, 9, -19 + swing, 5, 6, f('#cbd5e1'));
      px(ctx, 12, -19 + swing, 2, 6, f('#f8fafc'));
      break;
    }

    case 'necromancer': {
      // Dark crimson/purple cultist with glowing Eye Staff (Tiny RPG Pack 02!)
      px(ctx, -6, -18 + bob, 12, 17, '#0c0612');
      // Halo/crown arc behind head
      px(ctx, -7, -19 + bob, 2, 5, '#475569');
      px(ctx, 5, -19 + bob, 2, 5, '#475569');
      px(ctx, -5, -20 + bob, 10, 2, '#64748b');
      // Hood
      px(ctx, -5, -17 + bob, 10, 6, f('#7f1d1d'));
      px(ctx, -3, -15 + bob, 6, 4, '#09030f');
      px(ctx, -1, -14 + bob, 2, 2, '#facc15');
      // Robe
      px(ctx, -5, -11 + bob, 10, 10, f('#581c3a'));
      px(ctx, -2, -11 + bob, 4, 10, f('#991b1b'));
      px(ctx, -4, -3 + bob, 8, 2, f('#d97706'));
      // Eye Staff
      px(ctx, 6, -19 + bob, 2, 18, '#3f1e0e');
      px(ctx, 5, -22 + bob, 4, 4, '#f59e0b');
      px(ctx, 6, -21 + bob, 2, 2, '#fef08a');
      px(ctx, 7, -21 + bob, 1, 2, '#09060d');
      break;
    }

    case 'golem': {
      // Dark Stone Golem with glowing orange magma core (Tiny RPG Pack 02!)
      px(ctx, -11, -24 + bob, 22, 22, '#0e0b10');
      // Floating dark stone torso with pointed top
      px(ctx, -9, -18 + bob, 18, 10, f('#3b333a'));
      px(ctx, -8, -17 + bob, 16, 3, f('#5c5058'));
      // Lava neck ring
      px(ctx, -5, -18 + bob, 10, 2, '#ea580c');
      // Pointed stone head
      px(ctx, -5, -23 + bob, 10, 5, f('#4b4147'));
      px(ctx, -3, -25 + bob, 6, 2, f('#5c5058'));
      px(ctx, -2, -21 + bob, 2, 2, '#f97316');
      px(ctx, 1, -21 + bob, 2, 2, '#f97316');
      // Glowing magma core
      px(ctx, -2, -14 + bob, 4, 3, '#ea580c');
      px(ctx, -1, -13 + bob, 2, 1, '#fef08a');
      // Floating giant fists
      px(ctx, -13, -12 + bob, 5, 9, f('#2c262b'));
      px(ctx, -12, -11 + bob, 3, 2, '#f97316');
      px(ctx, 8, -12 + bob, 5, 9, f('#2c262b'));
      px(ctx, 9, -11 + bob, 3, 2, '#f97316');
      // Legs
      px(ctx, -6, -6, 4, 6, f('#2c262b'));
      px(ctx, 2, -6, 4, 6, f('#2c262b'));
      break;
    }

    case 'ice_fairy': {
      const fl = Math.sin(animTime * 22) * 2;
      px(ctx, -8, -13 + fl, 6, 5, 'rgba(186,230,253,0.85)');
      px(ctx, 2, -13 + fl, 6, 5, 'rgba(186,230,253,0.85)');
      px(ctx, -4, -14 + bob, 8, 10, '#082f49');
      px(ctx, -3, -13 + bob, 6, 8, f('#38bdf8'));
      px(ctx, -2, -12 + bob, 4, 3, f('#e0f2fe'));
      px(ctx, 0, -11 + bob, 2, 1, '#0c4a6e');
      break;
    }

    case 'rat': {
      px(ctx, -7, -9 + bob, 14, 7, '#1a1618');
      px(ctx, -6, -8 + bob, 12, 5, f('#64748b'));
      px(ctx, -5, -7 + bob, 5, 2, f('#94a3b8'));
      px(ctx, 2, -10 + bob, 3, 3, f('#475569')); // ear
      px(ctx, 4, -7 + bob, 2, 1, '#ef4444'); // red eye
      px(ctx, -10, -5, 4, 1, f('#f9a8d4')); // tail
      break;
    }

    case 'slime': {
      const sq = Math.sin(animTime * 7) > 0.3 ? 1 : -1;
      px(ctx, -7 - sq, -9 + sq, 14 + sq * 2, 9 - sq, '#082f49');
      px(ctx, -6 - sq, -8 + sq, 12 + sq * 2, 7 - sq, f('#0ea5e9'));
      px(ctx, -4, -7 + sq, 6, 2, f('#7dd3fc'));
      px(ctx, -2, -5 + sq, 2, 2, '#082f49');
      px(ctx, 2, -5 + sq, 2, 2, '#082f49');
      break;
    }

    case 'boss_beast': {
      // Colossal Cave Beast Guardian of the Portal (Fase 10!)
      const breathe = Math.sin(animTime * 4) > 0 ? 1 : 0;
      const slam = telegraph > 0 ? -4 : 0;
      // Aura glow
      ctx.fillStyle = telegraph > 0 ? 'rgba(239,68,68,0.28)' : 'rgba(168,85,247,0.18)';
      ctx.beginPath();
      ctx.arc(0, -20, 26, 0, Math.PI * 2);
      ctx.fill();

      // Tail
      px(ctx, -22, -12 + breathe, 8, 4, '#29201a');
      px(ctx, -24, -15 + breathe, 4, 4, f('#991b1b'));

      // Legs
      px(ctx, -13, -10, 7, 10, '#140c0a');
      px(ctx, -12, -9, 5, 8, f('#57534e'));
      px(ctx, 6, -10, 7, 10, '#140c0a');
      px(ctx, 7, -9, 5, 8, f('#57534e'));

      // Huge torso
      px(ctx, -16, -28 + breathe + slam, 32, 20, '#140c0a');
      px(ctx, -14, -26 + breathe + slam, 28, 16, f('#78716c'));
      px(ctx, -12, -25 + breathe + slam, 24, 6, f('#a8a29e'));
      // Mane
      px(ctx, -12, -33 + breathe + slam, 24, 10, f('#451a03'));
      // Giant curved horns
      px(ctx, -15, -39 + breathe + slam, 5, 7, f('#fef3c7'));
      px(ctx, -17, -42 + breathe + slam, 4, 4, f('#fde68a'));
      px(ctx, 10, -39 + breathe + slam, 5, 7, f('#fef3c7'));
      px(ctx, 13, -42 + breathe + slam, 4, 4, f('#fde68a'));
      // Head
      px(ctx, -9, -35 + breathe + slam, 18, 12, '#140c0a');
      px(ctx, -8, -34 + breathe + slam, 16, 10, f('#57534e'));
      // Glowing crimson eyes
      px(ctx, -5, -31 + breathe + slam, 4, 3, '#ef4444');
      px(ctx, -4, -30 + breathe + slam, 2, 1, '#fef08a');
      px(ctx, 2, -31 + breathe + slam, 4, 3, '#ef4444');
      px(ctx, 3, -30 + breathe + slam, 2, 1, '#fef08a');
      // Fangs
      px(ctx, -5, -26 + breathe + slam, 10, 2, '#1c1917');
      px(ctx, -4, -26 + breathe + slam, 2, 3, '#ffffff');
      px(ctx, 2, -26 + breathe + slam, 2, 3, '#ffffff');
      // Glowing claws
      px(ctx, -18, -16 + slam, 6, 10, f('#44403c'));
      px(ctx, 12, -16 + slam, 6, 10, f('#44403c'));
      px(ctx, 16, -10 + slam, 3, 2, '#ef4444');
      break;
    }
  }

  // Ice freeze encasing overlay!
  if (frozen) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.fillRect(-w / 2 - 2, -h - 2, w + 4, h + 4);
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-w / 2 - 2, -h - 2, w + 4, h + 4);
    // ice glints
    px(ctx, -w / 2, -h, 3, 2, '#ffffff');
    px(ctx, w / 2 - 4, -h + 4, 2, 2, '#e0f2fe');
  }

  // Burning overlay embers
  if (burning) {
    const fl = Math.sin(animTime * 28) * 2;
    px(ctx, -4 + fl, -h - 4, 3, 4, '#f97316');
    px(ctx, 2 - fl, -h - 6, 2, 4, '#facc15');
  }

  ctx.restore();
}

export function drawPickup(
  ctx: CanvasRenderingContext2D,
  type: PickupType,
  x: number,
  y: number,
  animTime: number,
  bobOffset: number,
  opened?: boolean
) {
  const bob = type === 'chest' ? 0 : Math.round(Math.sin(animTime * 5 + bobOffset) * 1.6);
  const cx = Math.round(x + 8);
  const cy = Math.round(y + 8 + bob);

  switch (type) {
    case 'coin': {
      const spin = Math.abs(Math.sin(animTime * 6 + bobOffset));
      const w = Math.max(2, Math.round(8 * spin));
      px(ctx, cx - w / 2 - 1, cy - 5, w + 2, 10, '#451a03');
      px(ctx, cx - w / 2, cy - 4, w, 8, '#f59e0b');
      if (w >= 4) {
        px(ctx, cx - w / 2 + 1, cy - 3, w - 2, 6, '#fde047');
        px(ctx, cx, cy - 2, 1, 4, '#f59e0b');
      }
      break;
    }
    case 'gem_green':
    case 'gem_blue':
    case 'gem_red': {
      const cDark = type === 'gem_green' ? '#065f46' : type === 'gem_blue' ? '#1e40af' : '#991b1b';
      const cMid = type === 'gem_green' ? '#10b981' : type === 'gem_blue' ? '#38bdf8' : '#ef4444';
      const cHi = type === 'gem_green' ? '#a7f3d0' : type === 'gem_blue' ? '#e0f2fe' : '#fecaca';
      px(ctx, cx - 5, cy - 5, 10, 10, '#0f172a');
      px(ctx, cx - 4, cy - 4, 8, 8, cDark);
      px(ctx, cx - 3, cy - 3, 6, 6, cMid);
      px(ctx, cx - 2, cy - 3, 2, 2, cHi);
      break;
    }
    case 'heart': {
      px(ctx, cx - 5, cy - 4, 10, 8, '#2b0812');
      px(ctx, cx - 4, cy - 4, 3, 3, '#ef4444');
      px(ctx, cx + 1, cy - 4, 3, 3, '#ef4444');
      px(ctx, cx - 4, cy - 2, 8, 3, '#dc2626');
      px(ctx, cx - 3, cy + 1, 6, 2, '#b91c1c');
      px(ctx, cx - 1, cy + 3, 2, 2, '#991b1b');
      px(ctx, cx - 3, cy - 3, 2, 1, '#fecaca');
      break;
    }
    case 'mana': {
      px(ctx, cx - 4, cy - 5, 8, 11, '#0c1222');
      px(ctx, cx - 2, cy - 6, 4, 2, '#cbd5e1'); // cork
      px(ctx, cx - 3, cy - 2, 6, 7, '#0284c7');
      px(ctx, cx - 2, cy - 1, 4, 5, '#38bdf8');
      px(ctx, cx - 2, cy - 1, 1, 3, '#e0f2fe');
      break;
    }
    case 'key': {
      px(ctx, cx - 5, cy - 3, 6, 6, '#451a03');
      px(ctx, cx - 4, cy - 2, 4, 4, '#facc15');
      px(ctx, cx - 3, cy - 1, 2, 2, '#451a03');
      px(ctx, cx + 1, cy - 1, 6, 2, '#facc15');
      px(ctx, cx + 3, cy + 1, 1, 2, '#eab308');
      px(ctx, cx + 5, cy + 1, 1, 3, '#eab308');
      break;
    }
    case 'scroll': {
      px(ctx, cx - 5, cy - 4, 10, 8, '#451a03');
      px(ctx, cx - 4, cy - 3, 8, 6, '#fde68a');
      px(ctx, cx - 5, cy - 4, 2, 8, '#b45309');
      px(ctx, cx + 3, cy - 4, 2, 8, '#b45309');
      px(ctx, cx - 2, cy - 1, 4, 1, '#78350f');
      px(ctx, cx - 2, cy + 1, 3, 1, '#78350f');
      break;
    }
    case 'star': {
      px(ctx, cx - 5, cy - 5, 10, 10, '#451a03');
      px(ctx, cx - 1, cy - 5, 2, 10, '#fde047');
      px(ctx, cx - 5, cy - 1, 10, 2, '#facc15');
      px(ctx, cx - 3, cy - 3, 6, 6, '#facc15');
      px(ctx, cx - 1, cy - 2, 2, 2, '#fef9c3');
      break;
    }
    case 'chest': {
      const topY = Math.round(y + 4);
      px(ctx, x + 1, topY, 14, 12, '#1f0e06');
      if (opened) {
        px(ctx, x + 2, topY + 4, 12, 7, '#78350f');
        px(ctx, x + 2, topY + 1, 12, 3, '#451a03');
        px(ctx, x + 4, topY + 5, 8, 2, '#facc15');
      } else {
        px(ctx, x + 2, topY + 1, 12, 10, '#92400e');
        px(ctx, x + 2, topY + 1, 12, 3, '#b45309');
        px(ctx, x + 2, topY + 5, 12, 1, '#f59e0b');
        px(ctx, x + 6, topY + 4, 4, 4, '#fde047');
        px(ctx, x + 7, topY + 5, 2, 2, '#451a03');
      }
      break;
    }
  }
}

export function drawProp(
  ctx: CanvasRenderingContext2D,
  type: PropType,
  x: number,
  y: number,
  animTime: number,
  h = 1
) {
  switch (type) {
    case 'mushroom': {
      px(ctx, x + 5, y + 10, 6, 6, '#1f0c0e');
      px(ctx, x + 6, y + 11, 4, 5, '#fef3c7');
      px(ctx, x + 2, y + 5, 12, 6, '#1f0c0e');
      px(ctx, x + 3, y + 6, 10, 4, '#dc2626');
      px(ctx, x + 4, y + 6, 8, 2, '#ef4444');
      px(ctx, x + 4, y + 7, 2, 2, '#ffffff');
      px(ctx, x + 9, y + 8, 2, 1, '#ffffff');
      break;
    }
    case 'skull': {
      px(ctx, x + 4, y + 9, 8, 7, '#0f0e13');
      px(ctx, x + 5, y + 10, 6, 5, '#e2e8f0');
      px(ctx, x + 6, y + 12, 1, 2, '#0f0e13');
      px(ctx, x + 9, y + 12, 1, 2, '#0f0e13');
      break;
    }
    case 'gravestone': {
      px(ctx, x + 2, y + 2, 12, 14, '#0f172a');
      px(ctx, x + 3, y + 3, 10, 13, '#64748b');
      px(ctx, x + 4, y + 4, 8, 2, '#94a3b8');
      px(ctx, x + 7, y + 7, 2, 5, '#334155');
      px(ctx, x + 5, y + 9, 6, 1, '#334155');
      break;
    }
    case 'cage': {
      const top = y;
      const height = Math.max(16, h * 16);
      // Chain
      px(ctx, x + 7, top - 16, 2, 16, '#475569');
      // Bars
      px(ctx, x + 2, top, 12, height, 'rgba(15,23,42,0.45)');
      px(ctx, x + 1, top, 14, 2, '#334155');
      px(ctx, x + 1, top + height - 2, 14, 2, '#334155');
      px(ctx, x + 2, top, 2, height, '#475569');
      px(ctx, x + 6, top, 1, height, '#64748b');
      px(ctx, x + 9, top, 1, height, '#64748b');
      px(ctx, x + 12, top, 2, height, '#475569');
      break;
    }
    case 'crystal_blue':
    case 'crystal_cyan': {
      const dark = type === 'crystal_blue' ? '#1e3a8a' : '#0e7490';
      const mid = type === 'crystal_blue' ? '#3b82f6' : '#22d3ee';
      const hi = '#e0f2fe';
      px(ctx, x + 3, y + 6, 4, 10, dark);
      px(ctx, x + 4, y + 7, 2, 8, mid);
      px(ctx, x + 6, y + 1, 6, 15, dark);
      px(ctx, x + 7, y + 2, 4, 13, mid);
      px(ctx, x + 8, y + 3, 2, 8, hi);
      px(ctx, x + 11, y + 8, 3, 8, dark);
      break;
    }
    case 'torch': {
      const fl = Math.sin(animTime * 18 + x) > 0 ? 1 : 0;
      px(ctx, x + 7, y + 8, 2, 8, '#78350f');
      px(ctx, x + 6, y + 7, 4, 2, '#451a03');
      px(ctx, x + 5, y + 3 - fl, 6, 5, '#ea580c');
      px(ctx, x + 6, y + 2 - fl, 4, 5, '#facc15');
      px(ctx, x + 7, y + 4, 2, 2, '#ffffff');
      break;
    }
    case 'brazier': {
      const fl = Math.sin(animTime * 16 + x) > 0 ? 1 : 0;
      px(ctx, x + 2, y + 10, 12, 6, '#1c1917');
      px(ctx, x + 3, y + 11, 10, 2, '#78716c');
      px(ctx, x + 4, y + 4 - fl, 8, 7, '#ea580c');
      px(ctx, x + 5, y + 3 - fl, 6, 6, '#facc15');
      px(ctx, x + 6, y + 6, 4, 3, '#fef9c3');
      break;
    }
    case 'banner': {
      const height = Math.max(24, h * 16);
      px(ctx, x + 1, y, 14, 2, '#f59e0b');
      px(ctx, x + 2, y + 2, 12, height - 6, '#991b1b');
      px(ctx, x + 4, y + 2, 8, height - 10, '#dc2626');
      px(ctx, x + 6, y + 6, 4, 8, '#fbbf24');
      px(ctx, x + 2, y + height - 4, 4, 4, '#991b1b');
      px(ctx, x + 10, y + height - 4, 4, 4, '#991b1b');
      break;
    }
    case 'crate': {
      px(ctx, x, y, 16, 16, '#271206');
      px(ctx, x + 1, y + 1, 14, 14, '#92400e');
      px(ctx, x + 2, y + 2, 12, 12, '#b45309');
      px(ctx, x + 1, y + 7, 14, 2, '#451a03');
      px(ctx, x + 7, y + 1, 2, 14, '#451a03');
      break;
    }
    case 'stalactite': {
      const height = Math.max(12, h * 14);
      px(ctx, x + 2, y, 12, Math.floor(height * 0.4), '#0e7490');
      px(ctx, x + 4, y, 8, Math.floor(height * 0.7), '#22d3ee');
      px(ctx, x + 6, y, 4, height, '#bae6fd');
      break;
    }
    case 'vine': {
      const height = Math.max(16, h * 16);
      for (let vy = 0; vy < height; vy += 4) {
        const sway = Math.round(Math.sin(animTime * 2 + x * 0.1 + vy * 0.1) * 1);
        px(ctx, x + 6 + sway, y + vy, 3, 4, vy % 8 === 0 ? '#4ade80' : '#16a34a');
      }
      break;
    }
    case 'lantern': {
      px(ctx, x + 7, y, 2, 6, '#334155');
      px(ctx, x + 5, y + 6, 6, 8, '#1e293b');
      px(ctx, x + 6, y + 7, 4, 6, '#fbbf24');
      px(ctx, x + 7, y + 8, 2, 3, '#fef9c3');
      break;
    }
    case 'bars_window': {
      px(ctx, x, y, 16, 16, '#0b101b');
      px(ctx, x + 3, y, 2, 16, '#475569');
      px(ctx, x + 8, y, 2, 16, '#475569');
      px(ctx, x + 13, y, 2, 16, '#475569');
      px(ctx, x, y + 7, 16, 2, '#334155');
      break;
    }
  }
}

export function drawPortal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  open: boolean,
  grand: boolean,
  animTime: number
) {
  ctx.save();
  const w = grand ? 44 : 26;
  const h = grand ? 60 : 34;
  const cx = x;
  const by = y;
  const cy = by - h / 2;

  // Stone arch frame
  ctx.fillStyle = '#0f0e17';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2 - 4, by - h - 4, w + 8, h + 4, [w / 2, w / 2, 0, 0]);
  ctx.fill();

  ctx.fillStyle = grand ? '#78716c' : '#475569';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2 - 2, by - h - 2, w + 4, h + 2, [w / 2, w / 2, 0, 0]);
  ctx.fill();

  // Inner arch recess
  ctx.fillStyle = open ? '#082f49' : '#0b0e18';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2 + 3, by - h + 4, w - 6, h - 4, [w / 2 - 3, w / 2 - 3, 0, 0]);
  ctx.fill();

  if (open) {
    // Swirling radiant energy vortex!
    const pulse = Math.sin(animTime * 6) * 2;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.65);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, '#bae6fd');
    grad.addColorStop(0.68, '#38bdf8');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, w / 2 + 6 + pulse, h / 2 + 6 + pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright oval
    ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, (w - 14) / 2 + pulse * 0.3, (h - 14) / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, (w - 20) / 2, (h - 22) / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting runes
    for (let i = 0; i < 6; i++) {
      const ang = animTime * 3.5 + (i * Math.PI) / 3;
      const rx = cx + Math.cos(ang) * (w / 2 - 5);
      const ry = cy + 2 + Math.sin(ang) * (h / 2 - 8);
      px(ctx, rx - 1, ry - 1, 2, 2, '#ffffff');
    }
  } else {
    // Locked rune seal
    ctx.strokeStyle = 'rgba(239,68,68,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 6);
    ctx.lineTo(cx + 7, cy + 8);
    ctx.moveTo(cx + 7, cy - 6);
    ctx.lineTo(cx - 7, cy + 8);
    ctx.stroke();
  }

  // Ornate arch runes on stone
  const runeColor = open ? '#38bdf8' : '#334155';
  px(ctx, cx - 2, by - h - 1, 4, 3, runeColor);
  px(ctx, cx - w / 2 - 1, by - h / 2, 3, 4, runeColor);
  px(ctx, cx + w / 2 - 2, by - h / 2, 3, 4, runeColor);

  ctx.restore();
}
