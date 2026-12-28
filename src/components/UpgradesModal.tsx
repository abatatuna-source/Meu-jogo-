import { Droplets, Gauge, Heart, Shield, Sparkles, Timer, X } from 'lucide-react';
import {
  getDerivedHeroStats,
  getUpgradeCost,
  getXpForNextLevel,
  HeroUpgrades,
  MAX_HERO_LEVEL,
  MAX_STAT_LEVEL,
  UpgradeKey,
} from '../game/types';
import { sound } from '../game/audio';
import { WoodenButton } from './WoodenButton';

interface UpgradesModalProps {
  heroLevel: number;
  heroXp: number;
  xpBank: number;
  upgrades: HeroUpgrades;
  onBuyUpgrade: (key: UpgradeKey, count: number) => void;
  onClose: () => void;
}

interface StatRowDef {
  key: UpgradeKey;
  label: string;
  accent: string;
  barColor: string;
  borderActive: string;
  icon: typeof Heart;
  describe: (val: number, derived: ReturnType<typeof getDerivedHeroStats>) => string;
}

const STAT_ROWS: StatRowDef[] = [
  {
    key: 'hp',
    label: 'Vida',
    accent: 'text-rose-300',
    barColor: 'from-rose-500 to-red-400',
    borderActive: 'border-rose-400/60',
    icon: Heart,
    describe: (_v, d) => `Máx ${d.maxHp} HP (+1 por nível)`,
  },
  {
    key: 'mp',
    label: 'Mana',
    accent: 'text-cyan-300',
    barColor: 'from-cyan-500 to-sky-400',
    borderActive: 'border-cyan-400/60',
    icon: Droplets,
    describe: (_v, d) => `Máx ${d.maxMp} MP · +${d.mpRegenPerSec.toFixed(1)}/s`,
  },
  {
    key: 'speed',
    label: 'Velocidade',
    accent: 'text-emerald-300',
    barColor: 'from-emerald-500 to-lime-400',
    borderActive: 'border-emerald-400/60',
    icon: Gauge,
    describe: (_v, d) => `${Math.round(d.speedMult * 100)}% velocidade de movimento`,
  },
  {
    key: 'shield',
    label: 'Escudo',
    accent: 'text-sky-300',
    barColor: 'from-sky-500 to-indigo-400',
    borderActive: 'border-sky-400/60',
    icon: Shield,
    describe: (_v, d) => `Tempo ${d.shieldInvulnSec.toFixed(2)}s · Custo ${d.shieldMpCost} MP`,
  },
  {
    key: 'cooldown',
    label: 'Recarga',
    accent: 'text-amber-300',
    barColor: 'from-amber-500 to-yellow-300',
    borderActive: 'border-amber-400/60',
    icon: Timer,
    describe: (_v, d) => `-${Math.round((1 - d.cooldownMult) * 100)}% tempo de recarga`,
  },
];

function calcBatchCost(currentLevel: number, count: number): { totalCost: number; actualCount: number } {
  let totalCost = 0;
  let actualCount = 0;
  for (let i = 0; i < count; i++) {
    const lvl = currentLevel + i;
    if (lvl >= MAX_STAT_LEVEL) break;
    totalCost += getUpgradeCost(lvl);
    actualCount += 1;
  }
  return { totalCost, actualCount };
}

export function UpgradesModal({
  heroLevel,
  heroXp,
  xpBank,
  upgrades,
  onBuyUpgrade,
  onClose,
}: UpgradesModalProps) {
  const safeLevel = Math.max(1, Math.min(MAX_HERO_LEVEL, heroLevel));
  const xpNeeded = getXpForNextLevel(safeLevel);
  const xpPct = safeLevel >= MAX_HERO_LEVEL ? 100 : Math.min(100, (heroXp / xpNeeded) * 100);
  const derived = getDerivedHeroStats(upgrades);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]">
      <div className="pixel-panel flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[8px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#35445e] bg-[#0c111d] px-5 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <h2 className="font-pixel text-xs text-amber-300">MELHORIAS (XP)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar melhorias"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border-2 border-[#4a5978] bg-[#1a2438] text-slate-200 hover:bg-[#2a3957]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary: Hero XP Level (max 1500) + Spendable XP */}
        <div className="flex flex-col gap-2 border-b border-[#2d3b54] bg-[#0e1522] px-5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-pixel text-[10px] text-amber-200">
                NÍVEL {safeLevel}/{MAX_HERO_LEVEL}
              </span>
              {safeLevel >= MAX_HERO_LEVEL && (
                <span className="rounded-[3px] border border-amber-400/70 bg-amber-950/70 px-1.5 py-0.5 font-pixel text-[6px] text-amber-200">
                  MÁXIMO
                </span>
              )}
            </div>
            <span className="font-pixel text-[9px] text-emerald-300 tabular-nums">
              XP DISPONÍVEL: {xpBank}
            </span>
          </div>

          <div className="relative h-3 w-full overflow-hidden rounded-[3px] border border-[#24324a] bg-[#090f19]">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-[width] duration-150"
              style={{ width: `${xpPct}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center font-pixel text-[6.5px] text-white drop-shadow-[0_1px_1px_#000] tabular-nums">
              {safeLevel >= MAX_HERO_LEVEL ? 'NÍVEL MÁXIMO' : `${heroXp} / ${xpNeeded} XP`}
            </span>
          </div>
          <p className="text-[10px] text-slate-400">
            Troque seu XP acumulado por melhorias permanentes nesta conta (máx. {MAX_STAT_LEVEL} em cada atributo).
          </p>
        </div>

        {/* 5 Upgradable Attributes (each strictly capped at 150) */}
        <div className="flex flex-col gap-2.5 overflow-y-auto p-4 sm:p-5">
          {STAT_ROWS.map((row) => {
            const Icon = row.icon;
            const current = Math.max(0, Math.min(MAX_STAT_LEVEL, upgrades[row.key] || 0));
            const isMax = current >= MAX_STAT_LEVEL;
            const cost1 = getUpgradeCost(current);
            const canBuy1 = !isMax && xpBank >= cost1;
            const batch5 = calcBatchCost(current, 5);
            const canBuy5 = batch5.actualCount > 1 && xpBank >= batch5.totalCost;
            const pct = (current / MAX_STAT_LEVEL) * 100;

            return (
              <div
                key={row.key}
                className={`flex flex-col gap-2 rounded-[6px] border-2 bg-[#0e1522] p-3 ${
                  isMax ? 'border-amber-400/70' : row.borderActive
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 shrink-0 ${row.accent}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{row.label}</span>
                        <span className="font-pixel text-[8px] text-slate-300 tabular-nums">
                          {current}/{MAX_STAT_LEVEL}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">{row.describe(current, derived)}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isMax ? (
                      <span className="rounded-[4px] border border-amber-400/80 bg-amber-950/60 px-2.5 py-1 font-pixel text-[7px] text-amber-200">
                        MÁXIMO
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={!canBuy1}
                          onClick={() => {
                            sound.gem();
                            onBuyUpgrade(row.key, 1);
                          }}
                          className={`cursor-pointer rounded-[4px] border px-2.5 py-1 text-[10px] font-bold tabular-nums transition-colors ${
                            canBuy1
                              ? 'border-emerald-400 bg-emerald-900/75 text-emerald-50 hover:bg-emerald-800'
                              : 'cursor-not-allowed border-[#35445e] bg-[#131b2b] text-slate-500'
                          }`}
                        >
                          +1 ({cost1} XP)
                        </button>
                        {batch5.actualCount > 1 && (
                          <button
                            type="button"
                            disabled={!canBuy5}
                            onClick={() => {
                              sound.levelUp();
                              onBuyUpgrade(row.key, batch5.actualCount);
                            }}
                            className={`cursor-pointer rounded-[4px] border px-2 py-1 text-[10px] font-bold tabular-nums transition-colors ${
                              canBuy5
                                ? 'border-amber-400 bg-amber-900/75 text-amber-50 hover:bg-amber-800'
                                : 'cursor-not-allowed border-[#35445e] bg-[#131b2b] text-slate-500'
                            }`}
                          >
                            +{batch5.actualCount}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[#1a2438]">
                  <div
                    className={`h-full bg-gradient-to-r ${row.barColor} transition-[width] duration-150`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end border-t-2 border-[#35445e] bg-[#0c111d] px-5 py-3">
          <WoodenButton variant="gold" size="sm" onClick={onClose}>
            VOLTAR
          </WoodenButton>
        </div>
      </div>
    </div>
  );
}
