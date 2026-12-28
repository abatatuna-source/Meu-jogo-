import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Swords } from 'lucide-react';
import { GameEngine } from '../game/engine';

interface TouchControlsProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
}

export function TouchControls({ engineRef }: TouchControlsProps) {
  const setKey = (key: 'left' | 'right' | 'up' | 'down' | 'jump', val: boolean) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (key === 'jump' && val) eng.input.jumpPressed = true;
    eng.input[key] = val;
  };

  const btnCls =
    'flex h-12 w-12 items-center justify-center rounded-[6px] border-2 border-slate-300/40 bg-[#0e1522]/70 text-slate-100 active:bg-amber-500/50 active:border-amber-200 touch-none';

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-14 flex items-end justify-between px-3 sm:px-5">
      {/* Left D-Pad */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Mover esquerda"
          className={btnCls}
          onPointerDown={() => setKey('left', true)}
          onPointerUp={() => setKey('left', false)}
          onPointerLeave={() => setKey('left', false)}
          onPointerCancel={() => setKey('left', false)}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            aria-label="Subir escada"
            className="flex h-10 w-10 items-center justify-center rounded-[6px] border-2 border-slate-300/35 bg-[#0e1522]/65 text-slate-100 active:bg-amber-500/50 touch-none"
            onPointerDown={() => setKey('up', true)}
            onPointerUp={() => setKey('up', false)}
            onPointerLeave={() => setKey('up', false)}
            onPointerCancel={() => setKey('up', false)}
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Descer escada"
            className="flex h-10 w-10 items-center justify-center rounded-[6px] border-2 border-slate-300/35 bg-[#0e1522]/65 text-slate-100 active:bg-amber-500/50 touch-none"
            onPointerDown={() => setKey('down', true)}
            onPointerUp={() => setKey('down', false)}
            onPointerLeave={() => setKey('down', false)}
            onPointerCancel={() => setKey('down', false)}
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          aria-label="Mover direita"
          className={btnCls}
          onPointerDown={() => setKey('right', true)}
          onPointerUp={() => setKey('right', false)}
          onPointerLeave={() => setKey('right', false)}
          onPointerCancel={() => setKey('right', false)}
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      {/* Right Jump + Attack */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          aria-label="Atacar"
          className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-300/70 bg-amber-900/70 text-amber-100 active:bg-amber-500/80 touch-none"
          onPointerDown={() => engineRef.current?.triggerAttack()}
        >
          <Swords className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Pular"
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-300/70 bg-emerald-900/70 font-pixel text-[8px] text-emerald-100 active:bg-emerald-500/80 touch-none"
          onPointerDown={() => setKey('jump', true)}
          onPointerUp={() => setKey('jump', false)}
          onPointerLeave={() => setKey('jump', false)}
          onPointerCancel={() => setKey('jump', false)}
        >
          PULO
        </button>
      </div>
    </div>
  );
}
