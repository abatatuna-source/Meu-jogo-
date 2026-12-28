import {
  Pause,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HudSnapshot, POWER_COOLDOWNS, POWER_COSTS } from '../game/types';

interface HudOverlayProps {
  hud: HudSnapshot;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onPause: () => void;
  onCastPower: (p: 'fire' | 'ice' | 'heal' | 'teleport') => void;
}

/** Pixel-art Heart icon matching the user's HUD bar reference */
function PixelHeartIcon() {
  return (
    <svg viewBox="0 0 13 12" className="h-3.5 w-3.5 shrink-0 drop-shadow-[0_1px_0_#101826]">
      <path d="M2 1h3v1h1v1h1V2h1V1h3v1h1v3h-1v1h-1v1H9v1H8v1H7v1H6V9H5V8H4V7H3V6H2V5H1V2h1V1z" fill="#182230" />
      <path d="M2 2h3v1h1v1h1V3h1V2h3v3h-1v1H9v1H8v1H7v1H6V8H5V7H4V6H3V5H2V2z" fill="#ef4444" />
      <rect x="3" y="3" width="2" height="1" fill="#fca5a5" />
      <rect x="3" y="4" width="1" height="1" fill="#ffffff" />
    </svg>
  );
}

/** Pixel-art Cyan Potion Flask icon matching the user's HUD bar reference */
function PixelManaFlaskIcon() {
  return (
    <svg viewBox="0 0 11 13" className="h-3.5 w-3 shrink-0 drop-shadow-[0_1px_0_#101826]">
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

/** Crisp pixel flame icon matching the user's Fogo button screenshot */
function PixelFireIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-5 w-5 sm:h-6 sm:w-6" shapeRendering="crispEdges">
      <rect x="7" y="1" width="2" height="2" fill="#dc2626" />
      <rect x="6" y="3" width="4" height="2" fill="#ea580c" />
      <rect x="4" y="5" width="8" height="3" fill="#dc2626" />
      <rect x="3" y="8" width="10" height="4" fill="#ea580c" />
      <rect x="4" y="12" width="8" height="2" fill="#dc2626" />
      <rect x="5" y="14" width="6" height="1" fill="#991b1b" />
      <rect x="10" y="3" width="2" height="2" fill="#f97316" />
      <rect x="5" y="6" width="6" height="6" fill="#f97316" />
      <rect x="6" y="7" width="4" height="6" fill="#facc15" />
      <rect x="7" y="9" width="2" height="4" fill="#fef9c3" />
    </svg>
  );
}

/** Crisp pixel ice crystal cluster icon matching the user's Gelo button screenshot */
function PixelIceIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-5 w-5 sm:h-6 sm:w-6" shapeRendering="crispEdges">
      {/* Side shards */}
      <rect x="2" y="7" width="3" height="6" fill="#1d4ed8" />
      <rect x="3" y="6" width="2" height="6" fill="#38bdf8" />
      <rect x="11" y="7" width="3" height="6" fill="#1d4ed8" />
      <rect x="11" y="6" width="2" height="6" fill="#38bdf8" />
      {/* Center crystal */}
      <rect x="6" y="2" width="4" height="2" fill="#bae6fd" />
      <rect x="5" y="4" width="6" height="9" fill="#0284c7" />
      <rect x="6" y="4" width="4" height="8" fill="#38bdf8" />
      <rect x="7" y="2" width="2" height="10" fill="#e0f2fe" />
      <rect x="7" y="3" width="1" height="6" fill="#ffffff" />
      {/* Base */}
      <rect x="3" y="12" width="10" height="2" fill="#1e3a8a" />
      <rect x="5" y="13" width="6" height="1" fill="#0284c7" />
    </svg>
  );
}

/** Crisp pixel emerald healing cross/heart icon for Cura */
function PixelHealIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-5 w-5 sm:h-6 sm:w-6" shapeRendering="crispEdges">
      <rect x="6" y="2" width="4" height="12" fill="#065f46" />
      <rect x="2" y="6" width="12" height="4" fill="#065f46" />
      <rect x="6" y="3" width="4" height="10" fill="#10b981" />
      <rect x="3" y="6" width="10" height="4" fill="#10b981" />
      <rect x="7" y="4" width="2" height="8" fill="#6ee7b7" />
      <rect x="4" y="7" width="8" height="2" fill="#6ee7b7" />
      <rect x="7" y="6" width="2" height="2" fill="#ecfdf5" />
    </svg>
  );
}

/** Crisp pixel purple swirling vortex icon matching the user's Teleporte button screenshot */
function PixelTeleportIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-5 w-5 sm:h-6 sm:w-6" shapeRendering="crispEdges">
      <rect x="4" y="2" width="8" height="12" fill="#4c1d95" />
      <rect x="2" y="4" width="12" height="8" fill="#4c1d95" />
      <rect x="5" y="1" width="6" height="1" fill="#6d28d9" />
      <rect x="5" y="14" width="6" height="1" fill="#6d28d9" />
      <rect x="1" y="5" width="1" height="6" fill="#6d28d9" />
      <rect x="14" y="5" width="1" height="6" fill="#6d28d9" />
      <rect x="4" y="3" width="8" height="10" fill="#9333ea" />
      <rect x="3" y="4" width="10" height="8" fill="#9333ea" />
      <rect x="5" y="4" width="6" height="8" fill="#c026d3" />
      <rect x="4" y="5" width="8" height="6" fill="#a855f7" />
      <rect x="6" y="6" width="4" height="4" fill="#3b0764" />
      <rect x="7" y="7" width="2" height="2" fill="#f5d0fe" />
    </svg>
  );
}

export function HudOverlay({
  hud,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onPause,
  onCastPower,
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
      renderIcon: () => <PixelFireIcon />,
    },
    {
      id: 'ice' as const,
      key: '2',
      label: 'Gelo',
      cost: POWER_COSTS.ice,
      cd: hud.iceCooldown,
      maxCd: POWER_COOLDOWNS.ice,
      renderIcon: () => <PixelIceIcon />,
    },
    {
      id: 'heal' as const,
      key: '3',
      label: 'Cura',
      cost: POWER_COSTS.heal,
      cd: hud.healCooldown,
      maxCd: POWER_COOLDOWNS.heal,
      renderIcon: () => <PixelHealIcon />,
    },
    {
      id: 'teleport' as const,
      key: '4',
      label: 'Teleporte',
      cost: POWER_COSTS.teleport,
      cd: hud.teleportCooldown,
      maxCd: POWER_COOLDOWNS.teleport,
      renderIcon: () => <PixelTeleportIcon />,
    },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-1.5 sm:p-2">
      {/* ── Top Row: Compact Floating HP/MP Bars (Left) · Mini Icons & Powers (Right) ── */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Two compact floating bars (~25% smaller), no enclosing box */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <PixelHeartIcon />
            <div className="relative h-2.5 w-[72px] sm:w-[84px] bg-[#182130]/75 border border-[#0b1019]/90 overflow-hidden rounded-[2px] shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
              <div
                className="h-full bg-gradient-to-b from-[#f87171] via-[#ef4444] to-[#b91c1c] transition-[width] duration-150"
                style={{ width: `${hpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-pixel text-[5px] text-white drop-shadow-[0_1px_1px_#000] tabular-nums">
                {hud.hp}/{hud.maxHp}
              </span>
            </div>
            {hud.regenActive && (
              <span className="font-pixel text-[4.5px] text-emerald-300 drop-shadow-[0_1px_1px_#000]">+HP</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <PixelManaFlaskIcon />
            <div className="relative h-2 w-[72px] sm:w-[84px] bg-[#182130]/75 border border-[#0b1019]/90 overflow-hidden rounded-[2px] shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
              <div
                className="h-full bg-gradient-to-b from-[#67e8f9] via-[#06b6d4] to-[#0284c7] transition-[width] duration-100"
                style={{ width: `${mpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-pixel text-[4.5px] text-white drop-shadow-[0_1px_1px_#000] tabular-nums">
                {hud.mp}/{hud.maxMp}
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right: Compact Sound/Settings/Pause + All 4 Distinct Power Buttons */}
        <div className="pointer-events-auto flex items-start gap-2">
          <div className="flex items-center gap-1 pt-0.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Desligar som' : 'Ligar som'}
              className="flex h-[20px] w-[20px] sm:h-[22px] sm:w-[22px] cursor-pointer items-center justify-center rounded-[3px] border border-[#8ca6c7]/45 bg-[#0e1522]/55 text-slate-100/90 hover:bg-[#1a263d]/85"
            >
              {soundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3 text-red-400" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Configurações"
              title="Configurações"
              className="flex h-[20px] w-[20px] sm:h-[22px] sm:w-[22px] cursor-pointer items-center justify-center rounded-[3px] border border-[#8ca6c7]/45 bg-[#0e1522]/55 text-slate-100/90 hover:bg-[#1a263d]/85"
            >
              <Settings className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pausar jogo"
              title="Pausar"
              className="flex h-[20px] w-[20px] sm:h-[22px] sm:w-[22px] cursor-pointer items-center justify-center rounded-[3px] border border-[#8ca6c7]/45 bg-[#0e1522]/55 text-amber-200 hover:bg-[#1a263d]/85"
            >
              <Pause className="h-3 w-3" />
            </button>
          </div>

          <div className="flex shrink-0 items-start gap-1.5">
            {powers.map((pw) => {
              const onCd = pw.cd > 0;
              const noMp = hud.mp < pw.cost;
              const cdPct = onCd ? Math.min(100, (pw.cd / pw.maxCd) * 100) : 0;
              const accentBorder =
                pw.id === 'fire'
                  ? 'border-orange-400/90 hover:border-orange-200'
                  : pw.id === 'ice'
                  ? 'border-cyan-400/90 hover:border-cyan-200'
                  : pw.id === 'heal'
                  ? 'border-emerald-400/90 hover:border-emerald-200'
                  : 'border-purple-400/90 hover:border-purple-200';
              return (
                <div key={pw.id} className="flex shrink-0 flex-col items-center gap-[2px]">
                  <button
                    type="button"
                    onClick={() => onCastPower(pw.id)}
                    disabled={onCd}
                    aria-label={`${pw.label} (Tecla ${pw.key})`}
                    title={`${pw.label} (Tecla ${pw.key} · ${pw.cost} MP)`}
                    className={`relative flex h-7 w-7 sm:h-8 sm:w-8 cursor-pointer items-center justify-center overflow-hidden rounded-[5px] border-2 ${accentBorder} bg-[#0e1522]/80 shadow-[0_2px_6px_rgba(0,0,0,0.55)] transition-transform duration-75 active:scale-95 active:bg-[#1e2c45] ${
                      noMp || onCd ? 'opacity-60 grayscale-[0.2]' : 'hover:bg-[#1a263d]/90'
                    }`}
                  >
                    <div className="flex h-5 w-5 items-center justify-center">
                      {pw.renderIcon()}
                    </div>
                    {onCd && (
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/72"
                        style={{ height: `${cdPct}%` }}
                      />
                    )}
                    {onCd && (
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-pixel text-[5.5px] text-white drop-shadow-[0_1px_0_#000]">
                        {pw.cd.toFixed(1)}
                      </span>
                    )}
                  </button>
                  <span
                    className="whitespace-nowrap font-rpg text-[6.5px] sm:text-[7.5px] font-bold text-slate-100 leading-none"
                    style={{ textShadow: '0 1px 0 #090d16, 1px 0 0 #090d16, -1px 0 0 #090d16' }}
                  >
                    {pw.label}
                  </span>
                </div>
              );
            })}
          </div>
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
          <div className="bg-[#0e1e2e]/92 border-2 border-cyan-400 px-4 py-1.5 font-pixel text-[9px] text-cyan-200 shadow-lg">
            RESPAWN · PROGRESSO MANTIDO
          </div>
        )}
        {hud.levelUpFlash > 0 && (
          <div className="bg-[#261c06]/90 border-2 border-yellow-300 px-4 py-1 font-pixel text-[10px] text-yellow-200 shadow-lg">
            SUBIU PARA O NÍVEL {hud.level}!
          </div>
        )}
      </div>

      {/* ── Bottom-Center: Boss HP Bar (100 HP in Fase 10!) ── */}
      <div className="flex justify-center pb-0.5">
        {hud.bossName && hud.bossHp !== undefined && hud.bossMaxHp !== undefined && (
          <div className="w-full max-w-[240px] sm:max-w-[280px] bg-[#120b0d]/90 border border-[#a83238] px-2.5 py-1 rounded-[3px] shadow-xl">
            <div className="flex items-center justify-between text-[6px] sm:text-[6.5px] font-pixel text-amber-200 mb-0.5">
              <span>{hud.bossName.toUpperCase()}</span>
              <span className="tabular-nums text-rose-300">
                {hud.bossHp}/{hud.bossMaxHp} HP
              </span>
            </div>
            <div className="h-2 w-full bg-[#2b1216] border border-black overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#f97316] transition-[width] duration-100"
                style={{ width: `${Math.max(0, (hud.bossHp / hud.bossMaxHp) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
