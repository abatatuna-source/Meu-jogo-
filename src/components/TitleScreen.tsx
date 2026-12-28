import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { sound } from '../game/audio';
import { drawHero } from '../game/sprites';

interface TitleScreenProps {
  onStart: () => void;
  onOpenMenu: () => void;
  onExit: () => void;
  onOpenSettings: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  unlockedPhase: number;
  characterName?: string;
}

type FocusBtn = 'start' | 'menu' | 'exit';

export function TitleScreen({
  onStart,
  onOpenMenu,
  onExit,
  onOpenSettings,
  soundEnabled,
  onToggleSound,
  unlockedPhase,
  characterName,
}: TitleScreenProps) {
  const [focused, setFocused] = useState<FocusBtn>('start');
  const [imgError, setImgError] = useState(false);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  // Living pixel-art ambient animation overlay over the title screen!
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const W = 640;
    const H = 360;
    let rafId = 0;
    let t = 0;
    let last = performance.now();

    // Floating layered clouds drifting steadily across the sky
    const clouds = [
      { x: 30, y: 26, w: 92, h: 24, spd: 14, alpha: 0.42 },
      { x: 240, y: 18, w: 74, h: 18, spd: 10, alpha: 0.34 },
      { x: 430, y: 46, w: 108, h: 26, spd: 12, alpha: 0.38 },
      { x: 540, y: 108, w: 86, h: 20, spd: 16, alpha: 0.28 },
      { x: 110, y: 88, w: 78, h: 18, spd: 11, alpha: 0.26 },
    ];

    // Swaying wind-blown tree canopies & vines framing the scene
    const trees = [
      { x: 26, baseY: 356, h: 92, w: 50, color: '#143824', highlight: '#225937', phase: 0.3 },
      { x: 70, baseY: 358, h: 66, w: 38, color: '#18472b', highlight: '#2f7245', phase: 1.5 },
      { x: 572, baseY: 358, h: 74, w: 42, color: '#163f28', highlight: '#28643e', phase: 2.6 },
      { x: 614, baseY: 356, h: 100, w: 54, color: '#123220', highlight: '#1f5032', phase: 0.9 },
    ];

    const vines = [
      { x: 12, len: 52, phase: 0.4 },
      { x: 38, len: 38, phase: 1.8 },
      { x: 596, len: 46, phase: 2.2 },
      { x: 622, len: 62, phase: 0.7 },
    ];

    // Soaring distant pixel birds
    const birds = [
      { x: 90, y: 118, spd: 22, phase: 0 },
      { x: 112, y: 110, spd: 20, phase: 1.4 },
      { x: 520, y: 148, spd: 24, phase: 2.8 },
    ];

    // Rising torch embers (anchored to hero torch + cave entrance torches)
    const torchOrigins = [
      { x: 196, y: 244, spread: 10 }, // hero torch
      { x: 137, y: 318, spread: 7 },  // left cave torch
      { x: 190, y: 316, spread: 7 },  // right cave torch
    ];
    const embers = Array.from({ length: 28 }, (_, i) => {
      const origin = torchOrigins[i % torchOrigins.length];
      return {
        ox: origin.x,
        oy: origin.y,
        spread: origin.spread,
        x: origin.x + (Math.random() - 0.5) * origin.spread,
        y: origin.y - Math.random() * 55,
        vy: 14 + Math.random() * 20,
        life: Math.random(),
        size: Math.random() > 0.6 ? 2 : 1.5,
      };
    });

    // Windblown green leaves & golden sunlit forest fireflies
    const fireflies = Array.from({ length: 22 }, (_, i) => ({
      x: Math.random() * W,
      y: 120 + Math.random() * 230,
      vx: 8 + Math.random() * 14,
      phase: i * 0.9,
      isLeaf: i % 3 === 0,
    }));

    // Twinkling glints around the "AS CAVERNAS PERDIDAS" logo
    const sparkles = [
      { x: 184, y: 98, phase: 0.2 },
      { x: 454, y: 76, phase: 1.6 },
      { x: 202, y: 156, phase: 3.1 },
      { x: 446, y: 164, phase: 4.4 },
      { x: 318, y: 38, phase: 2.3 },
    ];

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = false;

      const pxShift = (mouseRef.current.x - 0.5) * 10;
      const pyShift = (mouseRef.current.y - 0.5) * 4;

      // 1. Gently drifting soft layered sky clouds
      for (const cl of clouds) {
        cl.x += cl.spd * dt;
        if (cl.x > W + 60) cl.x = -cl.w - 30;
        const cx = Math.round(cl.x - pxShift * 0.45);
        const cy = Math.round(cl.y - pyShift * 0.25 + Math.sin(t * 0.7 + cl.y) * 1.5);
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${cl.alpha})`;
        ctx.beginPath();
        ctx.ellipse(cx + cl.w * 0.5, cy + cl.h * 0.62, cl.w * 0.48, cl.h * 0.34, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cl.w * 0.32, cy + cl.h * 0.42, cl.w * 0.28, cl.h * 0.34, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cl.w * 0.64, cy + cl.h * 0.44, cl.w * 0.26, cl.h * 0.31, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cl.w * 0.48, cy + cl.h * 0.28, cl.w * 0.2, cl.h * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Distant flapping pixel birds
      ctx.fillStyle = '#1e3a5f';
      for (const b of birds) {
        b.x += b.spd * dt;
        if (b.x > W + 20) b.x = -20;
        const bx = Math.round(b.x);
        const by = Math.round(b.y + Math.sin(t * 2.2 + b.phase) * 3.5);
        const flap = Math.sin(t * 10 + b.phase) > 0 ? -1.5 : 1.5;
        ctx.fillRect(bx - 4, by + flap, 2, 1.5);
        ctx.fillRect(bx - 1.5, by, 3, 1.5);
        ctx.fillRect(bx + 2, by + flap, 2, 1.5);
      }

      // 2b. Swaying framing trees & hanging vines moved by the wind
      for (const tr of trees) {
        const sway = Math.sin(t * 1.4 + tr.phase) * 5.5 + Math.sin(t * 2.7 + tr.phase) * 1.5;
        // Trunk
        ctx.fillStyle = '#2d1c12';
        ctx.beginPath();
        ctx.moveTo(tr.x - 6, tr.baseY);
        ctx.lineTo(tr.x + 6, tr.baseY);
        ctx.lineTo(tr.x + 3 + sway * 0.35, tr.baseY - tr.h * 0.6);
        ctx.lineTo(tr.x - 3 + sway * 0.35, tr.baseY - tr.h * 0.6);
        ctx.closePath();
        ctx.fill();
        // Multi-tiered rounded swaying canopy
        ctx.fillStyle = tr.color;
        ctx.beginPath();
        ctx.ellipse(tr.x + sway * 0.65, tr.baseY - tr.h * 0.56, tr.w * 0.58, tr.h * 0.24, 0, 0, Math.PI * 2);
        ctx.ellipse(tr.x + sway * 0.85, tr.baseY - tr.h * 0.76, tr.w * 0.44, tr.h * 0.22, 0, 0, Math.PI * 2);
        ctx.ellipse(tr.x + sway, tr.baseY - tr.h * 0.94, tr.w * 0.28, tr.h * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();
        // Sunlit foliage crest highlight
        ctx.fillStyle = tr.highlight;
        ctx.beginPath();
        ctx.ellipse(tr.x + sway * 0.9 - 3, tr.baseY - tr.h * 0.81, tr.w * 0.26, tr.h * 0.1, -0.2, 0, Math.PI * 2);
        ctx.ellipse(tr.x + sway * 1.02 - 2, tr.baseY - tr.h * 0.97, tr.w * 0.16, tr.h * 0.08, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = '#1f5e3b';
      ctx.lineWidth = 2;
      for (const v of vines) {
        const swayV = Math.sin(t * 1.8 + v.phase) * 7;
        ctx.beginPath();
        ctx.moveTo(v.x, 0);
        ctx.quadraticCurveTo(v.x + swayV * 0.5, v.len * 0.5, v.x + swayV, v.len);
        ctx.stroke();
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.ellipse(v.x + swayV, v.len, 2.5, 4, swayV * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Soft pulsing torch glow halos & rising blazing embers
      for (const tr of torchOrigins) {
        const fl = 14 + Math.sin(t * 14 + tr.x) * 3;
        ctx.save();
        ctx.fillStyle = 'rgba(251, 146, 60, 0.24)';
        ctx.fillRect(tr.x - fl, tr.y - fl * 0.7, fl * 2, fl * 1.4);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
        ctx.fillRect(tr.x - fl * 0.45, tr.y - fl * 0.4, fl * 0.9, fl * 0.8);
        ctx.restore();
      }

      for (const em of embers) {
        em.life += dt * 0.85;
        em.y -= em.vy * dt;
        em.x += Math.sin(t * 5 + em.oy + em.life * 6) * 14 * dt;
        if (em.life >= 1) {
          em.life = 0;
          em.x = em.ox + (Math.random() - 0.5) * em.spread;
          em.y = em.oy;
        }
        const a = Math.max(0, 1 - em.life);
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = em.life < 0.35 ? '#fef08a' : em.life < 0.7 ? '#fb923c' : '#ef4444';
        ctx.fillRect(Math.round(em.x), Math.round(em.y), em.size, em.size);
      }
      ctx.globalAlpha = 1;

      // 4. Drifting forest leaves & sunlit golden fireflies
      for (const ff of fireflies) {
        ff.x += ff.vx * dt;
        if (ff.x > W + 10) ff.x = -10;
        const fy = ff.y + Math.sin(t * 2.2 + ff.phase) * 8;
        const fx = ff.x + pxShift * 0.25;
        if (ff.isLeaf) {
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(Math.round(fx), Math.round(fy), 3, 2);
          ctx.fillStyle = '#15803d';
          ctx.fillRect(Math.round(fx) + 1, Math.round(fy) + 1, 2, 1);
        } else {
          ctx.globalAlpha = 0.35 + Math.abs(Math.sin(t * 3 + ff.phase)) * 0.55;
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
        }
      }
      ctx.globalAlpha = 1;

      // 5. Sparkling logo diamond glints
      for (const sp of sparkles) {
        const pulse = Math.sin(t * 3.4 + sp.phase);
        if (pulse > 0.35) {
          const r = Math.round((pulse - 0.35) * 8);
          ctx.fillStyle = '#fffbeb';
          ctx.fillRect(sp.x - r, sp.y, r * 2 + 1, 1);
          ctx.fillRect(sp.x, sp.y - r, 1, r * 2 + 1);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(sp.x - 1, sp.y - 1, 3, 3);
        }
      }

      // 6. Decorative animated idling/pacing hero near the lower path (no player control)
      const cycle = t * 0.42;
      const walkWave = Math.sin(cycle);
      const isMoving = Math.abs(Math.cos(cycle)) > 0.25;
      const heroX = 162 + walkWave * 36;
      const heroFacing: 1 | -1 = Math.cos(cycle) >= 0 ? 1 : -1;
      const heroY = 327 + Math.sin(t * (isMoving ? 10 : 2.6)) * (isMoving ? 1.1 : 0.7);
      // Soft ground shadow under idle hero
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(heroX + 8, 349, 9, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(heroX + 8, heroY + 10);
      ctx.scale(1.22, 1.22);
      ctx.translate(-8, -10);
      drawHero(
        ctx,
        0,
        0,
        heroFacing,
        Math.floor(t * (isMoving ? 8 : 2)),
        isMoving ? 'run' : 'idle',
        false,
        false,
        0,
        t,
        true
      );
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleAction = (fn: () => void) => {
    sound.unlock();
    sound.click();
    fn();
  };

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#1e3a5f]"
      onPointerDown={() => {
        sound.unlock();
        sound.startMusic('title');
      }}
      onPointerMove={(e) => {
        mouseRef.current = {
          x: e.clientX / Math.max(1, window.innerWidth),
          y: e.clientY / Math.max(1, window.innerHeight),
        };
      }}
    >
      {/* Soft matched sky/cavern outer fill when viewport isn't exact 16:9 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#499ce2] via-[#5bb0ef] to-[#1a221b]"
      />

      {/* Exact 16:9 interactive stage aligned to the user's title screen drawing */}
      <div className="relative aspect-video w-full max-h-full max-w-full overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
        {!imgError ? (
          <img
            src="/assets/aistudio/1798469247728_a6918e06.jpg"
            alt="As Cavernas Perdidas — Mundo 1"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="pixel-canvas h-full w-full object-cover select-none"
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-sky-500 to-emerald-950 p-6 text-center">
            <h1 className="font-pixel text-2xl sm:text-4xl text-amber-300 drop-shadow-[0_4px_0_#3b1d0a]">
              AS CAVERNAS PERDIDAS
            </h1>
            <p className="mt-2 font-pixel text-xs text-slate-100">
              MUNDO 1: AS CAVERNAS PERDIDAS
            </p>
          </div>
        )}

        {/* Animated Pixel-Art Atmosphere Canvas (clouds, birds, embers, leaves, fireflies, glints) */}
        <canvas
          ref={fxCanvasRef}
          width={640}
          height={360}
          aria-hidden="true"
          className="pixel-canvas pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Subtle continue / hero name hint */}
        {(unlockedPhase > 1 || characterName) && (
          <div className="pointer-events-none absolute left-4 top-3 flex items-center gap-2 bg-[#101826]/85 border-2 border-[#4a5978] px-2.5 py-1 text-[10px] font-pixel text-amber-200 shadow-lg">
            {characterName && <span className="text-sky-300">{characterName.toUpperCase()}</span>}
            {characterName && unlockedPhase > 1 && <span className="text-slate-500">·</span>}
            {unlockedPhase > 1 && <span>FASE {unlockedPhase}/10</span>}
          </div>
        )}

        {/* Interactive pixel-aligned hitbox: START */}
        <button
          type="button"
          aria-label="Start — Iniciar jogo"
          onMouseEnter={() => setFocused('start')}
          onFocus={() => setFocused('start')}
          onClick={() => handleAction(onStart)}
          className={`group absolute cursor-pointer rounded-[6px] transition-[box-shadow,transform] duration-100 focus-visible:outline-none ${
            focused === 'start'
              ? 'ring-2 ring-amber-200/90 shadow-[0_0_24px_rgba(251,191,36,0.65)]'
              : 'hover:ring-2 hover:ring-amber-200/70'
          } active:translate-y-[2px]`}
          style={{ left: '41.7%', top: '61.2%', width: '16.6%', height: '9.0%' }}
        >
          {focused === 'start' && (
            <span
              aria-hidden="true"
              className="animate-hand-bounce pointer-events-none absolute -left-[22%] top-1/2 -translate-y-1/2 text-[clamp(14px,2.2vw,28px)] drop-shadow-[0_2px_0_#1a0d06]"
            >
              <svg viewBox="0 0 12 12" className="h-[0.95em] w-[0.95em] fill-amber-300 stroke-[#261206] stroke-[1.2]">
                <polygon points="1,2 10,6 1,10" />
              </svg>
            </span>
          )}
        </button>

        {/* Interactive pixel-aligned hitbox: MENU */}
        <button
          type="button"
          aria-label="Menu — Selecionar fases"
          onMouseEnter={() => setFocused('menu')}
          onFocus={() => setFocused('menu')}
          onClick={() => handleAction(onOpenMenu)}
          className={`absolute cursor-pointer rounded-[6px] transition-[box-shadow,transform] duration-100 focus-visible:outline-none ${
            focused === 'menu'
              ? 'ring-2 ring-amber-200/90 shadow-[0_0_22px_rgba(251,191,36,0.55)]'
              : 'hover:ring-2 hover:ring-amber-200/70'
          } active:translate-y-[2px]`}
          style={{ left: '42.8%', top: '72.1%', width: '14.4%', height: '8.7%' }}
        >
          {focused === 'menu' && (
            <span
              aria-hidden="true"
              className="animate-hand-bounce pointer-events-none absolute -left-[26%] top-1/2 -translate-y-1/2 text-[clamp(14px,2.2vw,28px)] drop-shadow-[0_2px_0_#1a0d06]"
            >
              <svg viewBox="0 0 12 12" className="h-[0.95em] w-[0.95em] fill-amber-300 stroke-[#261206] stroke-[1.2]">
                <polygon points="1,2 10,6 1,10" />
              </svg>
            </span>
          )}
        </button>

        {/* Interactive pixel-aligned hitbox: EXIT */}
        <button
          type="button"
          aria-label="Exit — Sair do jogo"
          onMouseEnter={() => setFocused('exit')}
          onFocus={() => setFocused('exit')}
          onClick={() => handleAction(onExit)}
          className={`absolute cursor-pointer rounded-[6px] transition-[box-shadow,transform] duration-100 focus-visible:outline-none ${
            focused === 'exit'
              ? 'ring-2 ring-amber-200/90 shadow-[0_0_22px_rgba(251,191,36,0.55)]'
              : 'hover:ring-2 hover:ring-amber-200/70'
          } active:translate-y-[2px]`}
          style={{ left: '42.8%', top: '82.9%', width: '14.4%', height: '8.7%' }}
        >
          {focused === 'exit' && (
            <span
              aria-hidden="true"
              className="animate-hand-bounce pointer-events-none absolute -left-[26%] top-1/2 -translate-y-1/2 text-[clamp(14px,2.2vw,28px)] drop-shadow-[0_2px_0_#1a0d06]"
            >
              <svg viewBox="0 0 12 12" className="h-[0.95em] w-[0.95em] fill-amber-300 stroke-[#261206] stroke-[1.2]">
                <polygon points="1,2 10,6 1,10" />
              </svg>
            </span>
          )}
        </button>

        {/* Bottom-right Gear hitbox: Settings / Controls */}
        <button
          type="button"
          aria-label="Configurações e controles"
          title="Configurações e controles"
          onClick={() => handleAction(onOpenSettings)}
          className="absolute cursor-pointer rounded-[6px] transition-[box-shadow,transform] duration-100 hover:ring-2 hover:ring-amber-200/80 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          style={{ left: '87.5%', top: '88.6%', width: '5.5%', height: '9.4%' }}
        />

        {/* Bottom-right Speaker hitbox: Toggle Sound */}
        <button
          type="button"
          aria-label={soundEnabled ? 'Desligar som' : 'Ligar som'}
          title={soundEnabled ? 'Som ligado' : 'Som desligado'}
          onClick={onToggleSound}
          className="absolute flex cursor-pointer items-center justify-center rounded-[6px] transition-[box-shadow,transform] duration-100 hover:ring-2 hover:ring-amber-200/80 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          style={{ left: '93.5%', top: '88.6%', width: '5.5%', height: '9.4%' }}
        >
          {!soundEnabled && (
            <span className="flex h-full w-full items-center justify-center rounded-[6px] bg-black/55 text-red-400">
              <VolumeX className="h-5 w-5" />
            </span>
          )}
          <span className="sr-only">
            {soundEnabled ? <Volume2 /> : <VolumeX />}
          </span>
        </button>
      </div>
    </div>
  );
}
