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
  animTime: number,
  vibrantEyes = false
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

  // Pure shadowy black hood interior + subtle warm adventurer chin glint
  px(ctx, -1, -13 + bob, 4, 4, '#09060d');
  px(ctx, 0, -12 + bob, 3, 2, '#0f0c14');
  px(ctx, 0, -10 + bob, 3, 1, '#e8a87c');

  // Vibrant Mode: expressive glowing eye sparkles peeking beneath the crimson hood!
  if (vibrantEyes && !hurtFlash) {
    const pulse = 0.72 + Math.sin(animTime * 5.2) * 0.28;
    const blink = Math.sin(animTime * 1.65) > 0.96;
    if (!blink) {
      ctx.save();
      const eg = ctx.createRadialGradient(1.5, -11.5 + bob, 0, 1.5, -11.5 + bob, 5);
      eg.addColorStop(0, `rgba(254, 249, 195, ${0.58 * pulse})`);
      eg.addColorStop(0.5, `rgba(125, 211, 252, ${0.28 * pulse})`);
      eg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(1.5, -11.5 + bob, 5, 0, Math.PI * 2);
      ctx.fill();
      // Crisp bright pixel eyes
      px(ctx, 0, -12 + bob, 1, 1, '#fef9c3');
      px(ctx, 2, -12 + bob, 1, 1, '#ffffff');
      ctx.restore();
    }
  }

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
  telegraph: number,
  vibrantEyes = false
) {
  ctx.save();
  const cx = Math.round(x + w / 2);
  const cy = Math.round(y + h);
  ctx.translate(cx, cy);
  ctx.scale(facing, 1);

  const f = (c: string) => (hurtFlash ? '#ffffff' : c);
  const bob = Math.sin(animTime * 6) * 0.9;
  const wing = Math.sin(animTime * 16) * 2.5;
  const step = Math.sin(animTime * 9);

  // Local smooth shape helpers for organic silhouettes with crisp RPG outlines
  const oval = (ox: number, oy: number, rx: number, ry: number, fill: string, stroke?: string, lw = 1.2) => {
    ctx.beginPath();
    ctx.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };

  switch (type) {
    case 'imp': {
      // Sweeping barbed demon tail
      ctx.strokeStyle = f('#991b1b');
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -5 + bob);
      ctx.quadraticCurveTo(-9, -4 + bob, -10, -8 + bob);
      ctx.stroke();
      ctx.fillStyle = f('#ef4444');
      ctx.beginPath();
      ctx.moveTo(-10, -10 + bob);
      ctx.lineTo(-12, -7 + bob);
      ctx.lineTo(-8, -7 + bob);
      ctx.closePath();
      ctx.fill();

      // Bat-like curved demon wings
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 3, -9 + bob);
        ctx.quadraticCurveTo(s * 9, -15 + wing, s * 11, -10 + wing);
        ctx.quadraticCurveTo(s * 8, -9 + wing, s * 7, -6 + wing * 0.6);
        ctx.quadraticCurveTo(s * 5, -7 + bob, s * 3, -6 + bob);
        ctx.closePath();
        ctx.fillStyle = f('#991b1b');
        ctx.fill();
        ctx.strokeStyle = '#240710';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Rounded mischievous torso & head with warm highlight
      oval(0, -6.5 + bob, 4.5, 4.2, f('#b91c1c'), '#1a060b', 1.2);
      oval(-0.5, -10.5 + bob, 4.8, 4.2, f('#dc2626'), '#1a060b', 1.2);
      oval(-1, -12 + bob, 2.8, 1.5, f('#f87171'));

      // Curved ivory horns
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 2.2, -13.5 + bob);
        ctx.quadraticCurveTo(s * 4.8, -16.5 + bob, s * 3.8, -17.5 + bob);
        ctx.quadraticCurveTo(s * 2.5, -16 + bob, s * 1, -14 + bob);
        ctx.closePath();
        ctx.fillStyle = f('#fef3c7');
        ctx.fill();
        ctx.strokeStyle = '#29150b';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Expressive tilted glowing eyes + little fangs
      oval(-1.5, -10.3 + bob, 1.3, 1.4, '#fef08a');
      oval(2, -10.3 + bob, 1.3, 1.4, '#fef08a');
      px(ctx, -1, -10.5 + bob, 1, 1, '#7f1d1d');
      px(ctx, 2, -10.5 + bob, 1, 1, '#7f1d1d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(-1, -8 + bob, 1, 1);
      ctx.fillRect(2, -8 + bob, 1, 1);
      // Little clawed feet
      oval(-2.2, -2 + bob, 1.6, 1.1, f('#7f1d1d'), '#1a060b', 0.8);
      oval(2.2, -2 + bob, 1.6, 1.1, f('#7f1d1d'), '#1a060b', 0.8);
      break;
    }

    case 'skeleton': {
      // Articulated swinging sword behind/front
      ctx.save();
      ctx.translate(4, -8 + bob);
      ctx.rotate(-0.3 + step * 0.1);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-1, -1, 2, 4);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-3, -2, 6, 1.5);
      ctx.beginPath();
      ctx.moveTo(-1, -2);
      ctx.lineTo(0, -10);
      ctx.lineTo(1.2, -2);
      ctx.closePath();
      ctx.fillStyle = f('#e2e8f0');
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.restore();

      // Striding bony legs
      ctx.strokeStyle = f('#e2e8f0');
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, -5.5 + bob);
      ctx.lineTo(-2.5 + step * 1.4, -1);
      ctx.moveTo(2, -5.5 + bob);
      ctx.lineTo(2.5 - step * 1.4, -1);
      ctx.stroke();

      // Sculpted ribcage & pelvis
      oval(0, -6.5 + bob, 3, 1.4, f('#cbd5e1'), '#14141f', 0.9);
      oval(0, -9.2 + bob, 3.6, 2.7, f('#e2e8f0'), '#14141f', 1.1);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-2.6, -9.2 + bob);
      ctx.lineTo(2.6, -9.2 + bob);
      ctx.moveTo(-2.2, -7.8 + bob);
      ctx.lineTo(2.2, -7.8 + bob);
      ctx.stroke();

      // Rounded skull with dark eye sockets & cheekbones
      oval(0, -13.5 + bob, 4.2, 3.8, f('#f1f5f9'), '#14141f', 1.2);
      oval(-0.5, -15 + bob, 2.4, 1.2, f('#ffffff'));
      oval(0.5, -10.8 + bob, 2.6, 1.4, f('#cbd5e1'), '#14141f', 0.8);
      oval(-1.2, -13.3 + bob, 1.2, 1.4, '#0f172a');
      oval(1.9, -13.3 + bob, 1.2, 1.4, '#0f172a');
      px(ctx, -1, -13.5 + bob, 1, 1, '#f87171');
      px(ctx, 2, -13.5 + bob, 1, 1, '#f87171');
      break;
    }

    case 'bat': {
      const fl = Math.sin(animTime * 20) * 3.8;
      // Scalloped leathery wings
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 2, -8);
        ctx.quadraticCurveTo(s * 7, -15 + fl, s * 11, -10 + fl);
        ctx.quadraticCurveTo(s * 8, -7 + fl * 0.6, s * 7, -6 + fl * 0.4);
        ctx.quadraticCurveTo(s * 5, -7 + fl * 0.3, s * 4, -5);
        ctx.quadraticCurveTo(s * 3, -6, s * 2, -5.5);
        ctx.closePath();
        ctx.fillStyle = f('#6b21a8');
        ctx.fill();
        ctx.strokeStyle = '#120822';
        ctx.lineWidth = 1;
        ctx.stroke();
        // Inner wing rib highlight
        ctx.strokeStyle = f('#a855f7');
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(s * 2.5, -8.5);
        ctx.quadraticCurveTo(s * 6, -12 + fl * 0.8, s * 9.5, -9.5 + fl);
        ctx.stroke();
      }
      // Fluffy rounded purple body + pointed curved ears
      oval(0, -8, 4.2, 3.8, f('#581c87'), '#0f071a', 1.1);
      oval(-0.8, -9.2, 2.2, 1.5, f('#7e22ce'));
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 1.4, -10.8);
        ctx.lineTo(s * 3, -14.2);
        ctx.lineTo(s * 3.5, -10.2);
        ctx.closePath();
        ctx.fillStyle = f('#581c87');
        ctx.fill();
        ctx.strokeStyle = '#0f071a';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      oval(-1.2, -8.4, 0.9, 1, '#fda4af');
      oval(1.6, -8.4, 0.9, 1, '#fda4af');
      ctx.fillStyle = '#fff';
      ctx.fillRect(-1, -6.5, 1, 1);
      ctx.fillRect(1, -6.5, 1, 1);
      break;
    }

    case 'goblin': {
      // Long angled wooden spear with steel leaf blade
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -5 + bob);
      ctx.lineTo(10, -10 + bob);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, -11.8 + bob);
      ctx.lineTo(13.5, -11.2 + bob);
      ctx.lineTo(10, -8 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#e2e8f0');
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Agile striding legs
      oval(-2, -2, 1.7, 2.3, f('#3f6212'), '#0e170e', 0.9);
      oval(2, -2 + step * 0.6, 1.7, 2.3, f('#3f6212'), '#0e170e', 0.9);
      // Leather tunic torso + belt
      oval(0, -6.5 + bob, 4.2, 3.6, f('#78350f'), '#1c0f06', 1.1);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-3.8, -5.8 + bob, 7.6, 1.4);
      // Long pointed goblin ears
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 3.5, -11.5 + bob);
        ctx.quadraticCurveTo(s * 7.5, -13.5 + bob, s * 8.2, -11.2 + bob);
        ctx.quadraticCurveTo(s * 6, -9.8 + bob, s * 3.5, -9.8 + bob);
        ctx.closePath();
        ctx.fillStyle = f('#65a30d');
        ctx.fill();
        ctx.strokeStyle = '#0e170e';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      // Sculpted green head with highlight & snout
      oval(0, -11.2 + bob, 4.6, 3.7, f('#4d7c0f'), '#0e170e', 1.1);
      oval(-0.8, -12.6 + bob, 2.8, 1.5, f('#84cc16'));
      oval(2.8, -10.3 + bob, 1.8, 1.2, f('#65a30d'), '#0e170e', 0.8);
      // Slanted sly yellow eyes
      oval(-0.8, -11.4 + bob, 1.2, 1.1, '#facc15');
      oval(2.4, -11.4 + bob, 1.2, 1.1, '#facc15');
      px(ctx, -0.5, -11.8 + bob, 1, 1, '#14532d');
      px(ctx, 2.5, -11.8 + bob, 1, 1, '#14532d');
      break;
    }

    case 'flaming_skull': {
      const fFlick = Math.sin(animTime * 22) * 1.8;
      // Layered teardrop flame halo
      const outer = ctx.createRadialGradient(0, -10 + bob, 2, 0, -11 + bob, 12);
      outer.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      outer.addColorStop(0.5, 'rgba(249, 115, 22, 0.6)');
      outer.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(0, -11 + bob, 12, 0, Math.PI * 2);
      ctx.fill();

      // Flickering flame tongues rising above the skull
      ctx.beginPath();
      ctx.moveTo(-5.5, -10 + bob);
      ctx.quadraticCurveTo(-7, -17 + fFlick, -2.5, -18 - fFlick);
      ctx.quadraticCurveTo(-1, -23 + fFlick, 1.5, -19 - fFlick);
      ctx.quadraticCurveTo(5, -21 + fFlick, 5.5, -11 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#f97316');
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-3.2, -11 + bob);
      ctx.quadraticCurveTo(-2.5, -17 - fFlick * 0.6, 0, -19 + fFlick);
      ctx.quadraticCurveTo(3, -16, 3.2, -11 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#fde047');
      ctx.fill();

      // Sculpted rounded bone skull
      oval(0, -9.8 + bob, 5.2, 4.6, f('#fef3c7'), '#2c1106', 1.2);
      oval(-0.8, -11.8 + bob, 3, 1.6, f('#ffffff'));
      oval(0, -6.2 + bob, 3.2, 1.8, f('#fde68a'), '#2c1106', 0.9);
      // Burning eyes & nasal cavity
      oval(-1.8, -9.8 + bob, 1.5, 1.7, '#dc2626');
      oval(2, -9.8 + bob, 1.5, 1.7, '#dc2626');
      oval(-1.7, -9.8 + bob, 0.7, 0.9, '#fef08a');
      oval(2.1, -9.8 + bob, 0.7, 0.9, '#fef08a');
      break;
    }

    case 'knight': {
      // Flowing crimson helmet plume
      ctx.beginPath();
      ctx.moveTo(-1, -18 + bob);
      ctx.quadraticCurveTo(-6, -24 + bob, -8, -18 + bob + Math.sin(animTime * 8));
      ctx.quadraticCurveTo(-5, -17 + bob, 0, -17 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#dc2626');
      ctx.fill();
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Articulated armored greaves
      oval(-2.6, -2.2, 2.1, 2.4, f('#475569'), '#0f172a', 1);
      oval(2.4, -2.2 + step * 0.5, 2.1, 2.4, f('#475569'), '#0f172a', 1);

      // Curved steel breastplate + shoulder pauldrons
      oval(0, -8 + bob, 5.6, 5.2, f('#64748b'), '#0f172a', 1.2);
      oval(-1, -9.8 + bob, 3.6, 2.1, f('#94a3b8'));
      oval(-4.8, -10.2 + bob, 2.4, 2.2, f('#94a3b8'), '#0f172a', 1);
      oval(4.2, -10.2 + bob, 2.4, 2.2, f('#cbd5e1'), '#0f172a', 1);

      // Rounded medieval sallet helm + glowing cyan visor slit
      oval(0, -14.5 + bob, 4.8, 4.4, f('#94a3b8'), '#0f172a', 1.2);
      oval(-1, -16 + bob, 2.8, 1.4, f('#e2e8f0'));
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.roundRect(-0.8, -14.5 + bob, 5.2, 2.2, 1);
      ctx.fill();
      oval(2.2, -13.4 + bob, 1.3, 0.7, '#38bdf8');

      // Curved heraldic tower shield with golden cross emblem
      ctx.beginPath();
      ctx.moveTo(2.5, -12 + bob);
      ctx.lineTo(8.5, -12 + bob);
      ctx.lineTo(8.5, -6 + bob);
      ctx.quadraticCurveTo(8, -2.5 + bob, 5.5, -1.5 + bob);
      ctx.quadraticCurveTo(3, -2.5 + bob, 2.5, -6 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#cbd5e1');
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = f('#f59e0b');
      ctx.fillRect(4.8, -11 + bob, 1.4, 8);
      ctx.fillRect(3.4, -8.3 + bob, 4.2, 1.3);
      break;
    }

    case 'minotaur': {
      // Heavy double-bladed curved battle axe
      const swing = telegraph > 0 ? -0.45 : Math.sin(animTime * 4) * 0.06;
      ctx.save();
      ctx.translate(6, -12 + bob);
      ctx.rotate(swing);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-1, -8, 2.2, 18);
      ctx.beginPath();
      ctx.moveTo(1, -9);
      ctx.quadraticCurveTo(8, -12, 8.5, -5.5);
      ctx.quadraticCurveTo(8, 0, 1, -2.5);
      ctx.closePath();
      ctx.fillStyle = f('#cbd5e1');
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(7.2, -9.5);
      ctx.quadraticCurveTo(8.2, -5.5, 6.8, -1.8);
      ctx.stroke();
      ctx.restore();

      // Sturdy hooved legs
      oval(-4.2, -3.5, 3, 4, f('#5c2412'), '#140c08', 1.1);
      oval(4.2, -3.5 + step * 0.5, 3, 4, f('#5c2412'), '#140c08', 1.1);
      // Huge muscular curved shoulders & chest
      oval(0, -11.5 + bob, 8.2, 6.6, f('#9a3412'), '#140c08', 1.3);
      oval(-1.5, -13.5 + bob, 5.4, 3, f('#c2410c'));
      // Loincloth leather belt
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-6, -7.2 + bob, 12, 2.4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-2, -7.4 + bob, 4, 2.8);
      // Sculpted bull head with sweeping curved horns
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 4, -20 + bob);
        ctx.quadraticCurveTo(s * 9.5, -22 + bob, s * 8.5, -26 + bob);
        ctx.quadraticCurveTo(s * 6.5, -22.5 + bob, s * 2.5, -21 + bob);
        ctx.closePath();
        ctx.fillStyle = f('#fef3c7');
        ctx.fill();
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      oval(0, -18.2 + bob, 6.2, 5.2, f('#7c2d12'), '#140c08', 1.2);
      oval(1.5, -15.8 + bob, 3.6, 2.4, f('#b45309'), '#140c08', 0.9);
      // Golden nose ring
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(1.5, -14.3 + bob, 1.8, 0, Math.PI * 1.6);
      ctx.stroke();
      // Fierce glowing eyes
      oval(-1.5, -18.6 + bob, 1.5, 1.1, '#facc15');
      oval(3, -18.6 + bob, 1.5, 1.1, '#facc15');
      break;
    }

    case 'necromancer': {
      // Mystical arched iron halo crown behind hood
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -15.5 + bob, 7.2, Math.PI * 0.95, Math.PI * 2.05);
      ctx.stroke();

      // Ornate curved Eye Staff
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(6.5, -1);
      ctx.quadraticCurveTo(7.5, -11 + bob, 6.8, -19 + bob);
      ctx.stroke();
      oval(6.8, -20.5 + bob, 3.2, 2.8, '#f59e0b', '#29150b', 1);
      oval(6.8, -20.5 + bob, 1.8, 1.8, '#fef08a');
      oval(7.2, -20.5 + bob, 0.7, 1.3, '#09060d');

      // Flowing tapered cultist cloak with gold hem
      ctx.beginPath();
      ctx.moveTo(-4, -12 + bob);
      ctx.lineTo(4, -12 + bob);
      ctx.quadraticCurveTo(6.5, -5 + bob, 6, -1);
      ctx.quadraticCurveTo(0, 0.5, -6, -1);
      ctx.quadraticCurveTo(-6.5, -5 + bob, -4, -12 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#581c3a');
      ctx.fill();
      ctx.strokeStyle = '#0c0612';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Crimson central stole + gold trim
      ctx.beginPath();
      ctx.moveTo(-1.8, -12 + bob);
      ctx.lineTo(1.8, -12 + bob);
      ctx.lineTo(2.4, -1.5);
      ctx.lineTo(-2.4, -1.5);
      ctx.closePath();
      ctx.fillStyle = f('#991b1b');
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Pointed dark crimson hood + shadowed face + glowing amber eye
      ctx.beginPath();
      ctx.moveTo(-5.5, -11.5 + bob);
      ctx.quadraticCurveTo(-5, -19 + bob, 0, -19.5 + bob);
      ctx.quadraticCurveTo(5, -19 + bob, 5.2, -11.5 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#7f1d1d');
      ctx.fill();
      ctx.strokeStyle = '#0c0612';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      oval(0.5, -14.2 + bob, 3, 2.8, '#09030f');
      oval(1.4, -14.4 + bob, 1.2, 1.2, '#facc15');
      break;
    }

    case 'golem': {
      const floatY = Math.sin(animTime * 3.5) * 1.6;
      // Heavy mossy/cracked stone legs
      oval(-4.6, -4.5, 3.2, 4.5, f('#3f3740'), '#0e0b10', 1.2);
      oval(4.6, -4.5, 3.2, 4.5, f('#3f3740'), '#0e0b10', 1.2);

      // Massive rounded floating boulder torso with glowing lava fissure & magma heart
      ctx.beginPath();
      ctx.moveTo(-9.5, -16 + floatY);
      ctx.quadraticCurveTo(-11, -9 + floatY, -5.5, -6 + floatY);
      ctx.lineTo(5.5, -6 + floatY);
      ctx.quadraticCurveTo(11, -9 + floatY, 9.5, -16 + floatY);
      ctx.quadraticCurveTo(5, -20 + floatY, -5, -20 + floatY);
      ctx.closePath();
      ctx.fillStyle = f('#443c45');
      ctx.fill();
      ctx.strokeStyle = '#0e0b10';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      oval(-2, -16.5 + floatY, 5.5, 2.4, f('#665a66'));
      // Glowing magma fissures + core
      oval(0, -12.5 + floatY, 3.2, 2.4, '#ea580c');
      oval(0, -12.5 + floatY, 1.6, 1.3, '#fef08a');
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-3, -13 + floatY);
      ctx.lineTo(-7, -15 + floatY);
      ctx.moveTo(3, -13 + floatY);
      ctx.lineTo(7, -15 + floatY);
      ctx.stroke();

      // Craggy rounded head with glowing magma eyes
      oval(0, -21 + floatY, 5.2, 4.2, f('#524852'), '#0e0b10', 1.2);
      oval(-1.8, -20.8 + floatY, 1.3, 0.9, '#fb923c');
      oval(2.1, -20.8 + floatY, 1.3, 0.9, '#fb923c');

      // Massive floating boulder fists
      oval(-11.2, -9.5 + floatY * 1.2, 3.6, 4.8, f('#352f36'), '#0e0b10', 1.2);
      oval(11.2, -9.5 - floatY * 0.8, 3.6, 4.8, f('#352f36'), '#0e0b10', 1.2);
      oval(-11.2, -9.5 + floatY * 1.2, 1.6, 1.2, '#f97316');
      oval(11.2, -9.5 - floatY * 0.8, 1.6, 1.2, '#f97316');
      break;
    }

    case 'ice_fairy': {
      const fl = Math.sin(animTime * 20) * 2.5;
      // Translucent iridescent butterfly-crystal wings
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -8 + bob);
        ctx.quadraticCurveTo(s * 9, -18 + fl, s * 10, -10 + fl);
        ctx.quadraticCurveTo(s * 7, -6 + fl * 0.6, 0, -6 + bob);
        ctx.closePath();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 0.9;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -6 + bob);
        ctx.quadraticCurveTo(s * 6, -5 - fl * 0.5, s * 6, -2 - fl * 0.4);
        ctx.quadraticCurveTo(s * 3, -2, 0, -5 + bob);
        ctx.closePath();
        ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.fill();
      }
      // Glowing crystalline teardrop dress & round head
      ctx.beginPath();
      ctx.moveTo(0, -12 + bob);
      ctx.quadraticCurveTo(4.2, -6 + bob, 3, -1 + bob);
      ctx.quadraticCurveTo(0, 0 + bob, -3, -1 + bob);
      ctx.quadraticCurveTo(-4.2, -6 + bob, 0, -12 + bob);
      ctx.closePath();
      ctx.fillStyle = f('#0ea5e9');
      ctx.fill();
      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 1;
      ctx.stroke();
      oval(0, -11.5 + bob, 3.2, 3.1, f('#e0f2fe'), '#082f49', 1);
      oval(1.2, -11.5 + bob, 0.9, 1, '#0284c7');
      oval(-0.8, -11.5 + bob, 0.9, 1, '#0284c7');
      break;
    }

    case 'rat': {
      // Curved slender pink tail
      ctx.strokeStyle = f('#f9a8d4');
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, -3.5 + bob);
      ctx.quadraticCurveTo(-10, -2 + bob, -12, -6 + bob);
      ctx.stroke();
      // Rounded furry body & pointed nose
      oval(-1, -4.2 + bob, 5.2, 3.4, f('#64748b'), '#1a1618', 1.1);
      oval(-2, -5.2 + bob, 3.2, 1.5, f('#94a3b8'));
      oval(4.2, -3.8 + bob, 3.2, 2.2, f('#64748b'), '#1a1618', 1);
      // Cute rounded mouse ears
      oval(1.8, -7.2 + bob, 2, 2, f('#475569'), '#1a1618', 0.9);
      oval(2, -7.1 + bob, 1.1, 1.1, '#fda4af');
      // Nose & glowing red eye
      oval(7.2, -3.6 + bob, 0.9, 0.8, '#fda4af');
      oval(4.6, -4.4 + bob, 0.9, 0.9, '#ef4444');
      // Tiny paws
      oval(-3.5, -1, 1.2, 0.9, '#334155');
      oval(2.5, -1, 1.2, 0.9, '#334155');
      break;
    }

    case 'slime': {
      const sq = Math.sin(animTime * 7) * 1.4;
      // Smooth translucent bouncy gelatin dome!
      ctx.beginPath();
      ctx.moveTo(-7.5 - sq, -1);
      ctx.quadraticCurveTo(-8 - sq, -9.5 + sq, 0, -10.5 + sq);
      ctx.quadraticCurveTo(8 + sq, -9.5 + sq, 7.5 + sq, -1);
      ctx.quadraticCurveTo(0, 0.8, -7.5 - sq, -1);
      ctx.closePath();
      const sg = ctx.createRadialGradient(-2, -7 + sq, 1, 0, -5 + sq, 9);
      sg.addColorStop(0, f('#bae6fd'));
      sg.addColorStop(0.55, f('#0ea5e9'));
      sg.addColorStop(1, f('#0369a1'));
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Glossy specular shine arc + bubbles
      oval(-2.8, -7.5 + sq, 2.2, 1, 'rgba(255,255,255,0.75)');
      oval(2.5, -3.5 + sq * 0.4, 1, 1, 'rgba(224,242,254,0.55)');
      // Cute dark glossy eyes
      oval(-2.2, -4.5 + sq * 0.5, 1.1, 1.4, '#082f49');
      oval(2.2, -4.5 + sq * 0.5, 1.1, 1.4, '#082f49');
      px(ctx, -2, -5.2 + sq * 0.5, 1, 1, '#fff');
      px(ctx, 2, -5.2 + sq * 0.5, 1, 1, '#fff');
      break;
    }

    case 'boss_beast': {
      // Colossal Cave Beast Guardian of the Portal (Fase 10 — 100 HP!)
      const breathe = Math.sin(animTime * 4) * 1.4;
      const slam = telegraph > 0 ? -4.5 : 0;

      // Dramatic dark crimson/purple boss aura
      const aura = ctx.createRadialGradient(0, -20, 6, 0, -20, 32);
      aura.addColorStop(0, telegraph > 0 ? 'rgba(239,68,68,0.42)' : 'rgba(168,85,247,0.26)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -20, 32, 0, Math.PI * 2);
      ctx.fill();

      // Sweeping spiked tail with glowing ember tip
      ctx.strokeStyle = f('#44403c');
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -12 + breathe);
      ctx.quadraticCurveTo(-24, -10 + breathe, -26, -20 + breathe);
      ctx.stroke();
      oval(-26, -20 + breathe, 3.2, 3.2, '#dc2626', '#450a0a', 1);

      // Powerful sculpted legs & claws
      oval(-9.5, -5.5, 4.6, 6, f('#57534e'), '#140c0a', 1.4);
      oval(9.5, -5.5, 4.6, 6, f('#57534e'), '#140c0a', 1.4);
      oval(-9.5, -1, 5.2, 2.2, '#292524', '#140c0a', 1);
      oval(9.5, -1, 5.2, 2.2, '#292524', '#140c0a', 1);

      // Huge muscular curved stone-fur torso
      oval(0, -18 + breathe + slam, 15.5, 11.5, f('#57534e'), '#140c0a', 1.6);
      oval(-2, -21 + breathe + slam, 11.5, 6.2, f('#78716c'));
      // Chest armor plates / scar glow
      oval(0, -16 + breathe + slam, 7, 5, '#44403c');
      oval(0, -17 + breathe + slam, 3.5, 2.5, telegraph > 0 ? '#ef4444' : '#f97316');

      // Heavy spiked lion/beast mane
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rOut = i % 2 === 0 ? 14 : 10.5;
        const mx = Math.cos(a) * rOut;
        const my = -29 + breathe + slam + Math.sin(a) * (rOut * 0.78);
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      }
      ctx.closePath();
      ctx.fillStyle = f('#451a03');
      ctx.fill();
      ctx.strokeStyle = '#140c0a';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Sweeping giant curved ivory horns
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 6, -34 + breathe + slam);
        ctx.quadraticCurveTo(s * 18, -37 + breathe + slam, s * 17, -45 + breathe + slam);
        ctx.quadraticCurveTo(s * 12, -39 + breathe + slam, s * 4, -36 + breathe + slam);
        ctx.closePath();
        ctx.fillStyle = f('#fef3c7');
        ctx.fill();
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // Sculpted beast skull/head
      oval(0, -29 + breathe + slam, 9.8, 7.6, f('#57534e'), '#140c0a', 1.4);
      oval(-1.5, -31.5 + breathe + slam, 6, 3.2, f('#78716c'));
      // Fierce glowing crimson-gold eyes
      oval(-3.5, -30.2 + breathe + slam, 2.3, 1.7, '#ef4444');
      oval(4.2, -30.2 + breathe + slam, 2.3, 1.7, '#ef4444');
      oval(-3.2, -30.2 + breathe + slam, 1, 0.9, '#fef08a');
      oval(4.5, -30.2 + breathe + slam, 1, 0.9, '#fef08a');
      // Snarling jaw & fangs
      oval(0.5, -24.5 + breathe + slam, 5.2, 2.4, '#1c1917');
      ctx.fillStyle = '#ffffff';
      for (const fx of [-3, 2.5]) {
        ctx.beginPath();
        ctx.moveTo(fx, -26 + breathe + slam);
        ctx.lineTo(fx + 1, -22.5 + breathe + slam);
        ctx.lineTo(fx + 2, -26 + breathe + slam);
        ctx.closePath();
        ctx.fill();
      }

      // Massive muscular clawed arms
      oval(-15.5, -14.5 + slam + breathe, 4.6, 7.2, f('#44403c'), '#140c0a', 1.3);
      oval(15.5, -14.5 + slam - breathe * 0.5, 4.6, 7.2, f('#44403c'), '#140c0a', 1.3);
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#ef4444';
        for (let c = -1; c <= 1; c++) {
          ctx.beginPath();
          ctx.moveTo(s * 15.5 + c * 2.1, -8.2 + slam);
          ctx.lineTo(s * 15.5 + c * 2.6, -4.5 + slam);
          ctx.lineTo(s * 15.5 + c * 2.1 + 1.2, -8.2 + slam);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
  }

  // Vibrant Mode: glowing eye glint/sparkle on every enemy!
  if (vibrantEyes && !hurtFlash && !frozen) {
    const pulse = 0.68 + Math.sin(animTime * 6.5 + x * 0.1) * 0.32;
    const eyeMeta: Record<EnemyType, { yOff: number; spread: number; color: string; r: number }> = {
      imp:           { yOff: -9 + bob,  spread: 2, color: '#fde047', r: 4.5 },
      skeleton:      { yOff: -12,       spread: 2, color: '#f87171', r: 4 },
      bat:           { yOff: -6 + bob,  spread: 2, color: '#f43f5e', r: 4 },
      goblin:        { yOff: -11,       spread: 2, color: '#fde047', r: 4 },
      flaming_skull: { yOff: -7 + bob,  spread: 2, color: '#fef08a', r: 5 },
      knight:        { yOff: -13,       spread: 2, color: '#7dd3fc', r: 4.5 },
      minotaur:      { yOff: -17,       spread: 3, color: '#fb7185', r: 5.5 },
      necromancer:   { yOff: -13,       spread: 2, color: '#c084fc', r: 5 },
      golem:         { yOff: -16,       spread: 3, color: '#38bdf8', r: 5.5 },
      ice_fairy:     { yOff: -9 + bob,  spread: 2, color: '#bae6fd', r: 4.5 },
      rat:           { yOff: -5,        spread: 1.5, color: '#fca5a5', r: 3.5 },
      slime:         { yOff: -6,        spread: 2, color: '#a7f3d0', r: 4 },
      boss_beast:    { yOff: -30,       spread: 4, color: '#fef08a', r: 8.5 },
    };
    const em = eyeMeta[type];
    ctx.save();
    const glow = ctx.createRadialGradient(0.5, em.yOff, 0, 0.5, em.yOff, em.r);
    glow.addColorStop(0, em.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.7 * pulse;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0.5, em.yOff, em.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.min(1, 0.85 * pulse + 0.15);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(-em.spread), Math.round(em.yOff - 0.5), 1, 1);
    ctx.fillRect(Math.round(em.spread), Math.round(em.yOff - 0.5), 1, 1);
    ctx.restore();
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
      // Standing carved stone pedestal torch with tall warm flame (exact look from screenshot!)
      const fl = Math.sin(animTime * 18 + x) > 0 ? 1 : 0;
      const fl2 = Math.cos(animTime * 14 + x) > 0.3 ? 1 : 0;
      // Pedestal column base (spans down to ground tile!)
      px(ctx, x + 3, y + 29, 10, 3, '#1a1e30');
      px(ctx, x + 5, y + 10, 6, 20, '#1e2438');
      px(ctx, x + 6, y + 10, 3, 20, '#3b4664');
      px(ctx, x + 6, y + 10, 1, 20, '#5a688c');
      // Bowl capital
      px(ctx, x + 4, y + 8, 8, 3, '#0f1320');
      px(ctx, x + 5, y + 8, 6, 2, '#475569');
      // Tall layered blazing pixel flame
      px(ctx, x + 5, y + 2 - fl, 6, 6, '#dc2626');
      px(ctx, x + 6, y + 0 - fl2, 4, 3, '#ea580c');
      px(ctx, x + 6, y + 3 - fl, 4, 5, '#f97316');
      px(ctx, x + 6, y + 4, 4, 4, '#facc15');
      px(ctx, x + 7, y + 5, 2, 2, '#fef9c3');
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
      // Ornate tattered crimson banner with dark crest emblem (exact look from screenshot!)
      const height = Math.max(26, h * 16);
      // Dark iron mounting bar
      px(ctx, x, y, 16, 2, '#451a03');
      px(ctx, x + 1, y, 14, 1, '#d97706');
      // Crimson cloth body
      px(ctx, x + 1, y + 2, 14, height - 6, '#1f080d');
      px(ctx, x + 2, y + 2, 12, height - 7, '#7f1d1d');
      px(ctx, x + 3, y + 2, 10, height - 9, '#991b1b');
      px(ctx, x + 4, y + 2, 8, height - 10, '#b91c1c');
      // Dark crest emblem (sword/fleur-de-lis)
      const my = y + Math.floor(height * 0.34);
      px(ctx, x + 7, my - 3, 2, 11, '#3b0712');
      px(ctx, x + 5, my + 2, 6, 2, '#3b0712');
      px(ctx, x + 6, my + 4, 4, 2, '#4a0d19');
      // Pointed swallow-tail bottom edge
      px(ctx, x + 2, y + height - 5, 12, 2, '#7f1d1d');
      px(ctx, x + 3, y + height - 3, 4, 2, '#7f1d1d');
      px(ctx, x + 9, y + height - 3, 4, 2, '#7f1d1d');
      px(ctx, x + 7, y + height - 1, 2, 2, '#7f1d1d');
      break;
    }
    case 'crate': {
      // Detailed wooden crate with diagonal X cross-brace & rivets (exact look from screenshot!)
      px(ctx, x, y, 16, 16, '#1c0d04');
      px(ctx, x + 1, y + 1, 14, 14, '#78350f');
      px(ctx, x + 3, y + 3, 10, 10, '#5c280a');
      // Horizontal plank lines inside
      px(ctx, x + 3, y + 6, 10, 1, '#3b1806');
      px(ctx, x + 3, y + 10, 10, 1, '#3b1806');
      // Diagonal cross brace
      for (let i = 0; i < 10; i++) {
        px(ctx, x + 3 + i, y + 3 + i, 1, 1, '#a16207');
        px(ctx, x + 12 - i, y + 3 + i, 1, 1, '#92400e');
      }
      // Outer raised wood frame highlights
      px(ctx, x + 1, y + 1, 14, 2, '#b45309');
      px(ctx, x + 1, y + 1, 2, 14, '#a16207');
      px(ctx, x + 13, y + 1, 2, 14, '#451a03');
      px(ctx, x + 1, y + 13, 14, 2, '#451a03');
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
  animTime: number,
  hasKey = false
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
    // Locked heavy oak & iron dungeon door with golden padlock!
    const dx = cx - w / 2 + 3;
    const dy = by - h + 4;
    const dw = w - 6;
    const dh = h - 4;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(dx, dy, dw, dh, [w / 2 - 3, w / 2 - 3, 0, 0]);
    ctx.clip();

    // Wooden planks
    ctx.fillStyle = '#4a2511';
    ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = '#5c2e16';
    for (let pxOff = 0; pxOff < dw; pxOff += 5) {
      ctx.fillRect(dx + pxOff, dy, 4, dh);
      ctx.fillStyle = '#2d1408';
      ctx.fillRect(dx + pxOff + 4, dy, 1, dh);
      ctx.fillStyle = '#5c2e16';
    }

    // Iron reinforcement crossbars & rivets
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(dx, dy + Math.round(dh * 0.3), dw, 3);
    ctx.fillRect(dx, dy + Math.round(dh * 0.72), dw, 3);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(dx + 2, dy + Math.round(dh * 0.3) + 1, 2, 1);
    ctx.fillRect(dx + dw - 4, dy + Math.round(dh * 0.3) + 1, 2, 1);
    ctx.fillRect(dx + 2, dy + Math.round(dh * 0.72) + 1, 2, 1);
    ctx.fillRect(dx + dw - 4, dy + Math.round(dh * 0.72) + 1, 2, 1);
    ctx.restore();

    // Prominent central padlock (golden glint if key still missing, cyan unlocked glow if key held)
    const pulse = Math.sin(animTime * 4.5) * 0.6;
    const ly = Math.round(cy + 3 + pulse);
    if (!hasKey) {
      // Shackle
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx - 3, ly - 5, 6, 2);
      ctx.fillRect(cx - 3, ly - 4, 2, 4);
      ctx.fillRect(cx + 1, ly - 4, 2, 4);
      // Golden lock body
      ctx.fillStyle = '#451a03';
      ctx.fillRect(cx - 5, ly - 1, 10, 8);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - 4, ly, 8, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 3, ly, 6, 2);
      // Keyhole
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(cx - 1, ly + 2, 2, 3);
    } else {
      // Unlocked glowing seal waiting only for remaining enemies
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(cx - 3, ly - 2, 6, 6);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(cx - 1, ly, 2, 2);
    }
  }

  // Ornate arch runes on stone
  const runeColor = open ? '#38bdf8' : hasKey ? '#22d3ee' : '#f59e0b';
  px(ctx, cx - 2, by - h - 1, 4, 3, runeColor);
  px(ctx, cx - w / 2 - 1, by - h / 2, 3, 4, runeColor);
  px(ctx, cx + w / 2 - 2, by - h / 2, 3, 4, runeColor);

  ctx.restore();
}
