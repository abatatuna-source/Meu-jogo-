import { Check, Lock, RotateCcw, Unlock, X } from 'lucide-react';
import { LEVELS } from '../game/levels';
import { SaveData } from '../game/types';
import { WoodenButton } from './WoodenButton';

interface PhaseMenuModalProps {
  save: SaveData;
  currentPhaseId?: number;
  onSelectPhase: (phaseId: number) => void;
  onClose: () => void;
  onUnlockAll: () => void;
  onResetProgress: () => void;
}

const BIOME_COLORS: Record<string, string> = {
  moss_cave: 'from-[#281e3b] to-[#132418]',
  gem_labyrinth: 'from-[#1d253b] to-[#13291a]',
  cage_dungeon: 'from-[#1e293b] to-[#0f172a]',
  moss_crypt: 'from-[#242c26] to-[#121a12]',
  labyrinth_hall: 'from-[#2e303b] to-[#181921]',
  crystal_lasers: 'from-[#142c4a] to-[#0b1829]',
  ice_fortress: 'from-[#162847] to-[#0b1526]',
  mist_sanctuary: 'from-[#1c3245] to-[#0f1b26]',
  amber_catacomb: 'from-[#233238] to-[#261a0e]',
  portal_boss: 'from-[#3b261c] to-[#1a100c]',
};

export function PhaseMenuModal({
  save,
  onSelectPhase,
  onClose,
  onUnlockAll,
  onResetProgress,
}: PhaseMenuModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]">
      <div className="pixel-panel relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[6px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#35445e] bg-[#0c111d] px-5 py-3.5">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-amber-300">
              MUNDO 1: AS CAVERNAS PERDIDAS
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Recorde: <span className="text-amber-200 tabular-nums">{save.bestScore}</span> · Gemas:{' '}
              <span className="text-emerald-300 tabular-nums">{save.totalGems}</span> · Fases concluídas:{' '}
              <span className="text-sky-300 tabular-nums">{save.completedPhases.length}/10</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] border-2 border-[#4a5978] bg-[#1a2438] text-slate-200 hover:bg-[#2a3957]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grid of 10 phases */}
        <div className="grid grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3 md:grid-cols-5">
          {LEVELS.map((lvl) => {
            const unlocked = lvl.id <= save.unlockedPhase;
            const cleared = save.completedPhases.includes(lvl.id);
            const best = save.phaseBestScores[lvl.id] || 0;
            const grad = BIOME_COLORS[lvl.biome] || 'from-slate-800 to-slate-900';
            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectPhase(lvl.id)}
                className={`group relative flex flex-col justify-between rounded-[4px] border-2 p-2.5 text-left transition-transform duration-100 bg-gradient-to-b ${grad} ${
                  unlocked
                    ? cleared
                      ? 'border-emerald-400/80 cursor-pointer hover:-translate-y-0.5 hover:border-amber-300'
                      : 'border-[#5a6c8f] cursor-pointer hover:-translate-y-0.5 hover:border-amber-300'
                    : 'border-[#2c3547] opacity-55 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[9px] text-amber-300">
                    FASE {lvl.id}
                  </span>
                  {cleared ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : !unlocked ? (
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                  ) : null}
                </div>

                <div className="my-2 text-xs font-semibold leading-tight text-slate-100">
                  {lvl.name}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-300 tabular-nums">
                  <span>{lvl.id === 10 ? 'Chefe · 150 HP' : `${lvl.enemies.length} vilões`}</span>
                  {best > 0 && <span className="text-amber-200">{best}</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#35445e] bg-[#0c111d] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {save.unlockedPhase < 10 && (
              <button
                type="button"
                onClick={onUnlockAll}
                className="flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#4a5978] bg-[#1a2438] px-3 py-1.5 text-xs text-sky-200 hover:bg-[#24324d]"
              >
                <Unlock className="h-3.5 w-3.5" />
                Liberar todas as fases
              </button>
            )}
            <button
              type="button"
              onClick={onResetProgress}
              className="flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#4a5978] bg-[#1a2438] px-3 py-1.5 text-xs text-rose-300 hover:bg-[#2d1b22]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Zerar progresso
            </button>
          </div>
          <WoodenButton variant="wood" size="sm" onClick={onClose}>
            VOLTAR
          </WoodenButton>
        </div>
      </div>
    </div>
  );
}
