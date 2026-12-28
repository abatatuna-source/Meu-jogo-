import {
  Flame,
  Heart,
  KeyRound,
  Pause,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { HudSnapshot, POWER_COOLDOWNS, POWER_COSTS } from '../game/types';

interface HudOverlayProps {
  hud: HudSnapshot;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPause: () => void;
  onCastPower: (p: 'fire' | 'ice' | 'heal' | 'teleport') => void;
  onShieldStart: () => void;
  onShieldEnd: () => void;
  onAttack: () => void;
}

/**
 * Pixel-art Heart icon matching the user's HUD bar reference (db4bf62e...)
 */
function PixelHeartIcon() {
  return (
    <svg viewBox="0 0 13 12" className="h-5 w-5 shrink-0 drop-shadow-[0_2px_0_#101826]">
      <path d="M2 1h3v1h1v1h1V2h1V1h3v1h1v3h-1v1h-1v1H9v1H8v1H7v1H6V9H5V8H4V7H3V6H2V5H1V2h1V1z" fill="#182230" />
      <path d="M2 2h3v1h1v1h1V3h1V2h3v3h-1v1H9v1H8v1H7v1H6V8H5V7H4V6H3V5H2V2z" fill="#ef4444" />
      <rect x="3" y="3" width="2" height="1" fill="#fca5a5" />
      <rect x="3" y="4" width="1" height="1" fill="#ffffff" />
    </svg>
  );
}

/**
 * Pixel-art Cyan Potion Flask icon matching the user's HUD bar reference (db4bf62e...)
 */
function PixelManaFlaskIcon() {
  return (
    <svg viewBox="0 0 11 13" className="h-5 w-4 shrink-0 drop-shadow-[0_2px_0_#101826]">
      <rect x="3" y="0" width="5" height="2" fill="#182230" />
      <rect x="4" y="1" width="3" height="2" fill="#94a3b8" />
      <rect x="2" y="4" width="7" height="1" fill="#182230" />
      <rect x="1" y="5" width="9" height="6" fill="#182230" />
      <rect x="2" y="11" width="7" height="1" fill="#182230" />
      <rect x="2" y="6" width="7" height="5" fill="#06b6d4" />
      <rect x="3" y="5" width="5" height="1" fill="#22d3ee" />
      <rect x="3" y="7" width="1" height="3" fill="#cffafe" />
      <rect x="4" y="7" width="1" height="1" fill="#ffffff" />
    </svg>
  );
}

export function HudOverlay({
  hud,
  soundEnabled,
  onToggleSound,
  onPause,
  onCastPower,
  onShieldStart,
  onShieldEnd,
  onAttack,
}: HudOverlayProps) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / hud.maxMp) * 100));

  const powers = [
    {
      id: 'fire' as const,
      key: '1',
      label: 'Fogo',
      cost: POWER_COSTS.fire,
      cd: hud.fireCooldown,
      maxCd: POWER_COOLDOWNS.fire,
      icon: Flame,
      color: 'from-orange-600 to-red-700 border-orange-300',
    },
    {
      id: 'ice' as const,
      key: '2',
      label: 'Gelo',
      cost: POWER_COSTS.ice,
      cd: hud.iceCooldown,
      maxCd: POWER_COOLDOWNS.ice,
      icon: Snowflake,
      color: 'from-sky-500 to-blue-700 border-cyan-200',
    },
    {
      id: 'heal' as const,
      key: '3',
      label: 'Cura',
      cost: POWER_COSTS.heal,
      cd: hud.healCooldown,
      maxCd: POWER_COOLDOWNS.heal,
      icon: Sparkles,
      color: 'from-emerald-500 to-green-700 border-emerald-200',
    },
    {
      id: 'teleport' as const,
      key: '4',
      label: 'Telep.',
      cost: POWER_COSTS.teleport,
      cd: hud.teleportCooldown,
      maxCd: POWER_COOLDOWNS.teleport,
      icon: Zap,
      color: 'from-violet-600 to-indigo-800 border-purple-200',
    },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2 sm:p-3">
      {/* ── Top Bar: Faithful Heart/HP + Mana Flask/Blue Bar + Phase + Lives/Items ── */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        {/* Top-Left: HP Bar & Cyan Power Bar + Compact Survival Stats */}
        <div className="flex flex-col gap-1 bg-[#0e1522]/85 px-2.5 py-1.5 border-2 border-[#35445e] rounded-[3px] shadow-md">
          {/* Row 1: Heart + Red HP bar */}
          <div className="flex items-center gap-1.5">
            <PixelHeartIcon />
            <div className="relative h-3.5 w-28 sm:w-36 bg-[#273244] border-2 border-[#111827] overflow-hidden rounded-[2px]">
              <div
                className="h-full bg-gradient-to-b from-[#f87171] via-[#ef4444] to-[#b91c1c] transition-[width] duration-150"
                style={{ width: `${hpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-pixel text-[8px] text-white drop-shadow-[0_1px_0_#000] tabular-nums">
                {hud.hp}/{hud.maxHp}
              </span>
            </div>
            {hud.regenActive && (
              <span className="font-pixel text-[7px] text-emerald-300">+REGEN</span>
            )}
          </div>

          {/* Row 2: Flask + Cyan/Blue Power bar */}
          <div className="flex items-center gap-1.5">
            <PixelManaFlaskIcon />
            <div className="relative h-3 w-28 sm:w-36 bg-[#273244] border-2 border-[#111827] overflow-hidden rounded-[2px]">
              <div
                className="h-full bg-gradient-to-b from-[#67e8f9] via-[#06b6d4] to-[#0284c7] transition-[width] duration-100"
                style={{ width: `${mpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-pixel text-[7px] text-white drop-shadow-[0_1px_0_#000] tabular-nums">
                {hud.mp}/{hud.maxMp}
              </span>
            </div>
          </div>

          {/* Row 3: Lives + Level + Items (unboxed crisp metadata) */}
          <div className="flex items-center gap-2.5 pt-0.5 text-[10px] font-rpg font-semibold text-slate-200 tabular-nums">
            <span className="flex items-center gap-1 text-rose-300" title="Vidas extras">
              <Heart className="h-3 w-3 fill-rose-500 text-rose-300" />
              x{hud.lives}
            </span>
            <span className="text-slate-500">·</span>
            <span className="flex items-center gap-1 text-amber-300" title="Chaves">
              <KeyRound className="h-3 w-3" />
              {hud.keys}
            </span>
            <span className="text-slate-500">·</span>
            <span className="text-yellow-300" title="Moedas">{hud.coins}o</span>
            <span className="text-slate-500">·</span>
            <span className="text-emerald-300" title="Gemas">{hud.gems}g</span>
            <span className="text-slate-500">·</span>
            <span className="text-sky-200">Nv.{hud.level}</span>
          </div>
        </div>

        {/* Top-Center: Phase plaque + Enemies remaining */}
        <div className="flex flex-col items-center bg-[#0e1522]/85 px-3 py-1.5 border-2 border-[#35445e] rounded-[3px] shadow-md">
          <div className="font-pixel text-[9px] sm:text-[10px] text-amber-300 tracking-wide whitespace-nowrap">
            FASE {hud.phaseId}/10
          </div>
          <div
            className={`mt-0.5 font-pixel text-[8px] whitespace-nowrap tabular-nums ${
              hud.portalOpen ? 'text-cyan-300' : 'text-rose-300'
            }`}
          >
            {hud.portalOpen
              ? 'PORTAL ABERTO!'
              : `VILÕES: ${hud.enemiesRemaining}/${hud.enemiesTotal}`}
          </div>
        </div>

        {/* Top-Right: Score + Audio + Pause */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-[#0e1522]/85 px-2 py-1.5 border-2 border-[#35445e] rounded-[3px] shadow-md">
          <span className="font-pixel text-[9px] text-amber-200 tabular-nums pr-1 hidden sm:inline">
            {String(hud.score).padStart(5, '0')}
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Desligar som' : 'Ligar som'}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] border border-[#4a5978] bg-[#1a2438] text-slate-200 hover:bg-[#24324d]"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-red-400" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            aria-label="Pausar jogo"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] border border-[#4a5978] bg-[#1a2438] text-amber-200 hover:bg-[#24324d]"
          >
            <Pause className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ── Center Banners (Phase Intro / Respawn Room Reset / Level Up) ── */}
      <div className="pointer-events-none flex flex-col items-center gap-2">
        {hud.phaseBannerTimer > 0 && (
          <div className="bg-[#0e1522]/90 border-2 border-amber-400/80 px-4 py-2 text-center shadow-xl">
            <div className="font-pixel text-[10px] text-amber-300">
              {hud.phaseSubtitle.toUpperCase()}
            </div>
            <div className="mt-1 font-rpg text-base sm:text-lg font-bold text-white">
              {hud.phaseName}
            </div>
          </div>
        )}
        {hud.respawnBannerTimer > 0 && (
          <div className="bg-[#2a0e12]/90 border-2 border-rose-400 px-4 py-1.5 font-pixel text-[9px] text-rose-200 shadow-lg">
            VIDA PERDIDA · SALA REINICIADA
          </div>
        )}
        {hud.levelUpFlash > 0 && (
          <div className="bg-[#261c06]/90 border-2 border-yellow-300 px-4 py-1 font-pixel text-[10px] text-yellow-200 shadow-lg">
            SUBIU PARA O NÍVEL {hud.level}!
          </div>
        )}
      </div>

      {/* ── Bottom Area: Boss HP Bar (Fase 10) + Shield & 4 Powers Bar ── */}
      <div className="flex flex-col items-center gap-1.5">
        {/* Boss 150 HP bar (Fase 10!) */}
        {hud.bossName && hud.bossHp !== undefined && hud.bossMaxHp !== undefined && (
          <div className="w-full max-w-md bg-[#120b0d]/92 border-2 border-[#a83238] px-3 py-1.5 rounded-[3px] shadow-xl">
            <div className="flex items-center justify-between text-[8px] font-pixel text-amber-200 mb-1">
              <span>{hud.bossName.toUpperCase()}</span>
              <span className="tabular-nums text-rose-300">
                {hud.bossHp}/{hud.bossMaxHp} HP
              </span>
            </div>
            <div className="h-3 w-full bg-[#2b1216] border border-black overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#f97316] transition-[width] duration-100"
                style={{ width: `${Math.max(0, (hud.bossHp / hud.bossMaxHp) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Active Combat & Powers Bar (Escudo + 4 Poderes com custo & cooldown) */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-[#0e1522]/88 px-2 py-1 border-2 border-[#35445e] rounded-[3px] shadow-lg">
          {/* Espada */}
          <button
            type="button"
            onClick={onAttack}
            title="Espada (J / Z / Clique)"
            className="relative flex h-9 w-10 cursor-pointer flex-col items-center justify-center rounded-[3px] border-2 border-amber-200/80 bg-gradient-to-b from-amber-700 to-stone-800 text-amber-100 hover:brightness-110 active:translate-y-[1px]"
          >
            <Swords className="h-3.5 w-3.5" />
            <span className="font-pixel text-[6px] mt-0.5">J</span>
          </button>

          {/* Escudo */}
          <button
            type="button"
            onPointerDown={onShieldStart}
            onPointerUp={onShieldEnd}
            onPointerLeave={onShieldEnd}
            title="Escudo (Shift / K / X)"
            className={`relative flex h-9 w-12 cursor-pointer flex-col items-center justify-center rounded-[3px] border-2 transition-all ${
              hud.shieldActive
                ? 'border-cyan-200 bg-sky-600 text-white shadow-[0_0_12px_rgba(56,189,248,0.8)]'
                : 'border-sky-300/70 bg-gradient-to-b from-slate-700 to-slate-900 text-sky-200 hover:brightness-110'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span className="font-pixel text-[5.5px] mt-0.5">ESC</span>
          </button>

          <span aria-hidden="true" className="h-6 w-px bg-[#35445e]" />

          {/* 4 Elemental Powers */}
          {powers.map((pw) => {
            const Icon = pw.icon;
            const onCd = pw.cd > 0;
            const noMp = hud.mp < pw.cost;
            const cdPct = onCd ? Math.min(100, (pw.cd / pw.maxCd) * 100) : 0;
            return (
              <button
                key={pw.id}
                type="button"
                onClick={() => onCastPower(pw.id)}
                disabled={onCd}
                title={`${pw.label} (Tecla ${pw.key} · ${pw.cost} MP)`}
                className={`relative flex h-9 w-12 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[3px] border-2 bg-gradient-to-b ${pw.color} text-white transition-all active:translate-y-[1px] ${
                  noMp || onCd ? 'opacity-55 grayscale-[0.35]' : 'hover:brightness-115'
                }`}
              >
                {onCd && (
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/65"
                    style={{ height: `${cdPct}%` }}
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10 font-pixel text-[5.5px] leading-none mt-0.5">
                  {onCd ? `${pw.cd.toFixed(1)}` : `${pw.key}·${pw.cost}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
