import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Shield, Swords } from 'lucide-react';
import { GameEngine } from '../game/engine';
import { ControlStyle } from '../game/types';

interface TouchControlsProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  shieldActive?: boolean;
  controlStyle?: ControlStyle;
  buttonScale?: number;   // 50..130 (%)
  buttonOpacity?: number; // 20..100 (%)
  swapHands?: boolean;
  disabled?: boolean;
  xp?: number;
  xpToNext?: number;
  xpBank?: number;
  level?: number;
  onOpenUpgrades?: () => void;
}

/** Compact double chevron icon for Pular button */
function DoubleChevronUp() {
  return (
    <svg viewBox="0 0 16 14" className="h-3.5 w-4 sm:h-4 sm:w-4" shapeRendering="crispEdges">
      <polygon points="8,1 15,7 12,7 8,3.5 4,7 1,7" fill="#e2ecf8" />
      <polygon points="8,6 15,12 12,12 8,8.5 4,12 1,12" fill="#e2ecf8" />
    </svg>
  );
}

export function TouchControls({
  engineRef,
  shieldActive = false,
  controlStyle = 'joystick',
  buttonScale = 80,
  buttonOpacity = 60,
  swapHands = false,
  disabled = false,
  xp = 0,
  xpToNext = 50,
  xpBank = 0,
  level = 1,
  onOpenUpgrades,
}: TouchControlsProps) {
  const joyRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const upLatchedRef = useRef(false);
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const scale = Math.max(0.5, Math.min(1.3, buttonScale / 100));
  const opacity = Math.max(0.2, Math.min(1, buttonOpacity / 100));
  const maxRadius = 26 * scale;
  const deadZone = 0.24;

  const resetStick = () => {
    const wasUpLatched = upLatchedRef.current;
    pointerIdRef.current = null;
    upLatchedRef.current = false;
    setKnob({ x: 0, y: 0, active: false });
    const eng = engineRef.current;
    if (!eng) return;
    eng.input.left = false;
    eng.input.right = false;
    eng.input.up = false;
    eng.input.down = false;
    if (wasUpLatched) eng.input.jump = false;
  };

  const updateStickFromEvent = (clientX: number, clientY: number) => {
    const el = joyRef.current;
    const eng = engineRef.current;
    if (!el || !eng) return;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0 ? Math.sin(angle) * clamped : 0;

    setKnob({ x: kx, y: ky, active: true });

    const nx = dx / maxRadius;
    const ny = dy / maxRadius;

    eng.input.left = nx < -deadZone;
    eng.input.right = nx > deadZone;
    eng.input.down = ny > deadZone + 0.12;

    const pushingUp = ny < -(deadZone + 0.16);
    eng.input.up = pushingUp;
    if (pushingUp && !upLatchedRef.current) {
      upLatchedRef.current = true;
      eng.input.jumpPressed = true;
      eng.input.jump = true;
    } else if (!pushingUp && upLatchedRef.current) {
      upLatchedRef.current = false;
      eng.input.jump = false;
    }
  };

  const setDir = (dir: 'left' | 'right', val: boolean) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.input[dir] = val;
  };

  const setJump = (val: boolean) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (val) eng.input.jumpPressed = true;
    eng.input.jump = val;
  };

  const setShield = (val: boolean) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.input.shield = val;
  };

  const actionBtn =
    'flex h-8 w-8 sm:h-9 sm:w-9 flex-col items-center justify-center rounded-full border border-white/30 bg-[#0f172a]/55 text-[#e2ecf8] backdrop-blur-[1px] active:bg-[#334155]/80 active:border-white/80 active:scale-95 transition-all duration-75 touch-none cursor-pointer';

  const moveBlock =
    controlStyle === 'arrows' ? (
      /* Only TWO arrows: Left and Right */
      <div
        className="pointer-events-auto flex items-center gap-2.5"
        style={{ transform: `scale(${scale})`, transformOrigin: swapHands ? 'center right' : 'center left', opacity }}
      >
        <button
          type="button"
          aria-label="Andar para esquerda"
          onPointerDown={() => setDir('left', true)}
          onPointerUp={() => setDir('left', false)}
          onPointerLeave={() => setDir('left', false)}
          onPointerCancel={() => setDir('left', false)}
          className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/30 bg-[#0f172a]/55 text-[#e2ecf8] active:bg-white/25 active:border-white/80 active:scale-95 transition-all duration-75 touch-none cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label="Andar para direita"
          onPointerDown={() => setDir('right', true)}
          onPointerUp={() => setDir('right', false)}
          onPointerLeave={() => setDir('right', false)}
          onPointerCancel={() => setDir('right', false)}
          className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/30 bg-[#0f172a]/55 text-[#e2ecf8] active:bg-white/25 active:border-white/80 active:scale-95 transition-all duration-75 touch-none cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    ) : (
      /* Almost-Invisible Circular Touch Virtual Joystick */
      <div
        style={{ transform: `scale(${scale})`, transformOrigin: swapHands ? 'center right' : 'center left', opacity }}
        className="pointer-events-auto"
      >
        <div
          ref={joyRef}
          role="application"
          aria-label="Joystick virtual"
          onPointerDown={(e) => {
            if (pointerIdRef.current !== null) return;
            pointerIdRef.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateStickFromEvent(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (pointerIdRef.current !== e.pointerId) return;
            updateStickFromEvent(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            resetStick();
          }}
          onPointerCancel={() => {
            resetStick();
          }}
          className={`relative flex h-[76px] w-[76px] sm:h-[88px] sm:w-[88px] items-center justify-center rounded-full border transition-colors duration-150 touch-none cursor-pointer ${
            knob.active
              ? 'border-white/45 bg-white/[0.12]'
              : 'border-white/[0.22] bg-white/[0.05]'
          }`}
        >
          <div className="pointer-events-none h-10 w-10 sm:h-12 sm:w-12 rounded-full border border-white/[0.1]" />
          <div
            className={`pointer-events-none absolute h-6 w-6 sm:h-7 sm:w-7 rounded-full border transition-colors duration-100 ${
              knob.active
                ? 'border-white/75 bg-white/45 shadow-[0_0_10px_rgba(255,255,255,0.28)]'
                : 'border-white/35 bg-white/22'
            }`}
            style={{
              transform: `translate(${knob.x / scale}px, ${knob.y / scale}px)`,
            }}
          />
        </div>
      </div>
    );

  const actionBlock = (
    <div
      className="pointer-events-auto flex items-center gap-2 sm:gap-2.5"
      style={{ transform: `scale(${scale})`, transformOrigin: swapHands ? 'center left' : 'center right', opacity }}
    >
      <button
        type="button"
        aria-label="Escudo"
        title="Escudo"
        onPointerDown={() => setShield(true)}
        onPointerUp={() => setShield(false)}
        onPointerLeave={() => setShield(false)}
        onPointerCancel={() => setShield(false)}
        className={`${actionBtn} ${
          shieldActive
            ? '!border-cyan-300/95 !bg-sky-600/80 !text-white shadow-[0_0_10px_rgba(56,189,248,0.65)]'
            : 'hover:border-sky-200/70'
        }`}
      >
        <Shield className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-sky-300" />
      </button>

      <button
        type="button"
        aria-label="Atacar com espada"
        title="Atacar"
        onPointerDown={() => engineRef.current?.triggerAttack()}
        className={`${actionBtn} hover:border-amber-200/70 active:bg-amber-700/75`}
      >
        <Swords className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-300" />
      </button>

      <button
        type="button"
        aria-label="Pular e subir escadas"
        title="Pular / Subir escadas"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setJump(true);
        }}
        onPointerUp={() => setJump(false)}
        onPointerCancel={() => setJump(false)}
        className="flex h-10 w-10 sm:h-11 sm:w-11 flex-col items-center justify-center rounded-full border border-white/35 bg-[#0f172a]/58 text-[#e2ecf8] active:bg-[#334155]/80 active:border-white/90 active:scale-95 transition-all duration-75 touch-none cursor-pointer"
      >
        <DoubleChevronUp />
      </button>
    </div>
  );

  const xpPct = Math.max(0, Math.min(100, xpToNext > 0 ? (xp / xpToNext) * 100 : 0));

  const xpBar = (
    <button
      type="button"
      onClick={onOpenUpgrades}
      disabled={!onOpenUpgrades}
      title="Abrir melhorias de XP"
      className={`pointer-events-auto mx-2 flex min-w-[96px] max-w-[200px] flex-1 flex-col items-center gap-1 rounded-[5px] border border-emerald-500/25 bg-[#0a1320]/70 px-2.5 py-1.5 transition-colors ${
        onOpenUpgrades ? 'cursor-pointer hover:border-emerald-400/60 hover:bg-[#0f1d2e]/85' : 'cursor-default'
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2 leading-none">
        <span className="font-pixel text-[6.5px] sm:text-[7px] text-amber-200 tabular-nums">
          NV.{level}
        </span>
        <span className="flex items-center gap-1 font-pixel text-[6.5px] sm:text-[7px] text-emerald-300 tabular-nums">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_#4ade80]" />
          {xpBank} XP
        </span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full border border-emerald-950 bg-[#071019]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-lime-300 transition-[width] duration-200"
          style={{ width: `${xpPct}%` }}
        />
      </div>
    </button>
  );

  const dockHeight = controlStyle === 'joystick' ? Math.max(76, Math.round(92 * scale)) : Math.max(58, Math.round(66 * scale));

  return (
    <div
      style={{ minHeight: `${dockHeight}px` }}
      className={`relative z-20 flex w-full shrink-0 items-center justify-between gap-2 border-t-2 border-[#253147] bg-gradient-to-b from-[#0d1422] to-[#080c15] px-3 sm:px-6 py-1.5 select-none transition-opacity duration-150 ${
        swapHands ? 'flex-row-reverse' : 'flex-row'
      } ${disabled ? 'pointer-events-none opacity-30' : 'opacity-100'}`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/25 to-transparent" />
      {moveBlock}
      {xpBar}
      {actionBlock}
    </div>
  );
}
