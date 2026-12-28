import { Music, Smartphone, Volume2, X } from 'lucide-react';
import { Difficulty, SaveData } from '../game/types';
import { WoodenButton } from './WoodenButton';

interface ControlsModalProps {
  save: SaveData;
  onUpdate: (patch: Partial<SaveData>) => void;
  onClose: () => void;
}

export function ControlsModal({ save, onUpdate, onClose }: ControlsModalProps) {
  const difficulties: { id: Difficulty; label: string; desc: string }[] = [
    { id: 'normal', label: 'Normal', desc: '3 vidas extras' },
    { id: 'aventureiro', label: 'Aventureiro', desc: 'Vilões mais ágeis' },
    { id: 'lenda', label: 'Lenda', desc: '2 vidas · dano alto' },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]">
      <div className="pixel-panel w-full max-w-lg overflow-hidden rounded-[6px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#35445e] bg-[#0c111d] px-5 py-3">
          <h2 className="font-pixel text-xs text-amber-300">CONFIGURAÇÕES E CONTROLES</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] border-2 border-[#4a5978] bg-[#1a2438] text-slate-200 hover:bg-[#2a3957]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-5 p-5">
          {/* Audio & Touch toggles */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onUpdate({ soundEnabled: !save.soundEnabled })}
              className={`flex flex-1 min-w-[140px] cursor-pointer items-center justify-between rounded-[4px] border-2 px-3 py-2 text-xs font-semibold ${
                save.soundEnabled
                  ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                  : 'border-[#4a5978] bg-[#151d2e] text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2"><Volume2 className="h-4 w-4" /> Efeitos</span>
              <span>{save.soundEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdate({ musicEnabled: !save.musicEnabled })}
              className={`flex flex-1 min-w-[140px] cursor-pointer items-center justify-between rounded-[4px] border-2 px-3 py-2 text-xs font-semibold ${
                save.musicEnabled
                  ? 'border-sky-400 bg-sky-950/60 text-sky-200'
                  : 'border-[#4a5978] bg-[#151d2e] text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2"><Music className="h-4 w-4" /> Música</span>
              <span>{save.musicEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdate({ showTouchControls: !save.showTouchControls })}
              className={`flex flex-1 min-w-[140px] cursor-pointer items-center justify-between rounded-[4px] border-2 px-3 py-2 text-xs font-semibold ${
                save.showTouchControls
                  ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                  : 'border-[#4a5978] bg-[#151d2e] text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2"><Smartphone className="h-4 w-4" /> Toque</span>
              <span>{save.showTouchControls ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* Difficulty */}
          <div>
            <div className="mb-2 font-pixel text-[9px] text-amber-200">DIFICULDADE</div>
            <div className="grid grid-cols-3 gap-2">
              {difficulties.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onUpdate({ difficulty: d.id })}
                  className={`cursor-pointer rounded-[4px] border-2 p-2 text-center transition-colors ${
                    save.difficulty === d.id
                      ? 'border-amber-300 bg-amber-900/50 text-amber-100'
                      : 'border-[#35445e] bg-[#131b2b] text-slate-300 hover:border-[#5a6c8f]'
                  }`}
                >
                  <div className="text-xs font-bold">{d.label}</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Keyboard Controls table */}
          <div>
            <div className="mb-2 font-pixel text-[9px] text-amber-200">TECLADO</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-200 border-t border-[#2d3b54] pt-2.5">
              <div className="flex justify-between"><span className="text-slate-400">Mover</span><span className="font-pixel text-[8px] text-amber-200">A/D · ←/→</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Pular</span><span className="font-pixel text-[8px] text-amber-200">ESPAÇO · W</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Escada</span><span className="font-pixel text-[8px] text-amber-200">W/S · ↑/↓</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Espada</span><span className="font-pixel text-[8px] text-amber-200">J · Z · CLIQUE</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Escudo</span><span className="font-pixel text-[8px] text-sky-300">SHIFT · K · X</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Fogo (burn)</span><span className="font-pixel text-[8px] text-orange-300">1</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Gelo (freeze)</span><span className="font-pixel text-[8px] text-cyan-300">2</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Cura</span><span className="font-pixel text-[8px] text-emerald-300">3</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Teleporte</span><span className="font-pixel text-[8px] text-purple-300">4</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Pausar</span><span className="font-pixel text-[8px] text-slate-300">ESC · P</span></div>
            </div>
          </div>

          <div className="flex justify-end">
            <WoodenButton variant="gold" size="sm" onClick={onClose}>
              SALVAR E FECHAR
            </WoodenButton>
          </div>
        </div>
      </div>
    </div>
  );
}
