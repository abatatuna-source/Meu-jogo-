import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { sound } from '../game/audio';

interface TitleScreenProps {
  onStart: () => void;
  onOpenMenu: () => void;
  onExit: () => void;
  onOpenSettings: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  unlockedPhase: number;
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
}: TitleScreenProps) {
  const [focused, setFocused] = useState<FocusBtn>('start');
  const [imgError, setImgError] = useState(false);

  const handleAction = (fn: () => void) => {
    sound.unlock();
    sound.click();
    fn();
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#1e3a5f]">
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

        {/* Living torch flicker glows positioned over the hero's torch & cave entrance torches */}
        <div
          aria-hidden="true"
          className="animate-torch pointer-events-none absolute rounded-full bg-amber-300/35 blur-md"
          style={{ left: '28.2%', top: '65.2%', width: '5%', height: '9%' }}
        />
        <div
          aria-hidden="true"
          className="animate-torch pointer-events-none absolute rounded-full bg-orange-400/30 blur-md"
          style={{ left: '19.5%', top: '86%', width: '3.8%', height: '7%' }}
        />
        <div
          aria-hidden="true"
          className="animate-torch pointer-events-none absolute rounded-full bg-orange-400/30 blur-md"
          style={{ left: '28%', top: '85.5%', width: '3.8%', height: '7%' }}
        />

        {/* Subtle continue hint when player has progress */}
        {unlockedPhase > 1 && (
          <div className="pointer-events-none absolute left-4 top-3 bg-[#101826]/85 border-2 border-[#4a5978] px-2.5 py-1 text-[10px] font-pixel text-amber-200 shadow-lg">
            FASE {unlockedPhase}/10 DESBLOQUEADA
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
              {/* Crisp pixel indicator dot/arrow accent */}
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
