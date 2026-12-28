import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Music, Save, Sparkles, User, Volume2, X } from 'lucide-react';
import { Difficulty, GraphicsQuality, SaveData } from '../game/types';
import { sound } from '../game/audio';
import { WoodenButton } from './WoodenButton';

interface ControlsModalProps {
  save: SaveData;
  accountName: string;
  onUpdate: (patch: Partial<SaveData>) => void;
  onSaveNow: () => void;
  onClose: () => void;
}

export function ControlsModal({ save, accountName, onUpdate, onSaveNow, onClose }: ControlsModalProps) {
  const [savedNotice, setSavedNotice] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleManualSave = () => {
    sound.click();
    onSaveNow();
    setSavedNotice(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSavedNotice(false), 2000);
  };
  const difficulties: { id: Difficulty; label: string; desc: string }[] = [
    { id: 'normal', label: 'Normal', desc: '3 vidas extras' },
    { id: 'aventureiro', label: 'Aventureiro', desc: 'Vilões mais ágeis' },
    { id: 'lenda', label: 'Lenda', desc: '2 vidas · dano alto' },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
      <div className="pixel-panel flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[8px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#35445e] bg-[#0c111d] px-5 py-3">
          <h2 className="font-pixel text-xs text-amber-300">CONFIGURAÇÕES</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border-2 border-[#4a5978] bg-[#1a2438] text-slate-200 hover:bg-[#2a3957]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          {/* Volume Sliders Section */}
          <div className="flex flex-col gap-3 rounded-[6px] border border-[#2d3b54] bg-[#0e1522] p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[9px] text-amber-200">ÁUDIO E VOLUME</span>
              <button
                type="button"
                onClick={() => sound.playTestChime()}
                className="cursor-pointer rounded-[3px] border border-sky-400/60 bg-sky-950/60 px-2.5 py-1 text-[10px] font-semibold text-sky-200 hover:bg-sky-900/70"
              >
                Testar som
              </button>
            </div>

            {/* Music Volume */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => onUpdate({ musicEnabled: !save.musicEnabled })}
                  className={`flex cursor-pointer items-center gap-1.5 font-semibold ${
                    save.musicEnabled ? 'text-sky-300' : 'text-slate-500 line-through'
                  }`}
                >
                  <Music className="h-3.5 w-3.5" />
                  Música ({save.musicEnabled ? 'Ligada' : 'Muda'})
                </button>
                <span className="font-pixel text-[8px] text-slate-200 tabular-nums">
                  {save.musicVolume}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={save.musicVolume}
                disabled={!save.musicEnabled}
                onChange={(e) => onUpdate({ musicVolume: Number(e.target.value) })}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#24324a] accent-sky-400 disabled:opacity-40"
              />
            </div>

            {/* SFX Volume */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => onUpdate({ soundEnabled: !save.soundEnabled })}
                  className={`flex cursor-pointer items-center gap-1.5 font-semibold ${
                    save.soundEnabled ? 'text-emerald-300' : 'text-slate-500 line-through'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Efeitos Sonoros ({save.soundEnabled ? 'Ligados' : 'Mudos'})
                </button>
                <span className="font-pixel text-[8px] text-slate-200 tabular-nums">
                  {save.sfxVolume}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={save.sfxVolume}
                disabled={!save.soundEnabled}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onUpdate({ sfxVolume: val });
                }}
                onPointerUp={() => {
                  if (save.soundEnabled) sound.click();
                }}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#24324a] accent-emerald-400 disabled:opacity-40"
              />
            </div>
          </div>

          {/* On-Screen Buttons Customization */}
          <div className="flex flex-col gap-3 rounded-[6px] border border-[#2d3b54] bg-[#0e1522] p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[9px] text-amber-200">BOTÕES NA TELA</span>
              <button
                type="button"
                onClick={() => onUpdate({ showTouchControls: !save.showTouchControls })}
                className={`cursor-pointer rounded-[3px] border px-2 py-0.5 font-pixel text-[7px] ${
                  save.showTouchControls
                    ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                    : 'border-[#35445e] bg-[#131b2b] text-slate-400'
                }`}
              >
                {save.showTouchControls ? 'ATIVADOS' : 'OCULTOS'}
              </button>
            </div>

            {/* Style selector: Joystick vs 2 Arrows (← / →) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  onUpdate({ controlStyle: 'joystick' });
                }}
                className={`cursor-pointer rounded-[5px] border-2 px-3 py-2 text-left transition-colors ${
                  save.controlStyle === 'joystick'
                    ? 'border-sky-300 bg-sky-950/55 text-sky-100'
                    : 'border-[#35445e] bg-[#131b2b] text-slate-300 hover:border-[#5a6c8f]'
                }`}
              >
                <div className="text-xs font-bold">Joystick</div>
                <div className="text-[10px] text-slate-400">Círculo quase invisível</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.click();
                  onUpdate({ controlStyle: 'arrows' });
                }}
                className={`cursor-pointer rounded-[5px] border-2 px-3 py-2 text-left transition-colors ${
                  save.controlStyle === 'arrows'
                    ? 'border-sky-300 bg-sky-950/55 text-sky-100'
                    : 'border-[#35445e] bg-[#131b2b] text-slate-300 hover:border-[#5a6c8f]'
                }`}
              >
                <div className="text-xs font-bold">2 Setas (← →)</div>
                <div className="text-[10px] text-slate-400">Só esquerda e direita</div>
              </button>
            </div>

            {/* Size & Transparency sliders */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] text-slate-200">
                  <span>Tamanho</span>
                  <span className="font-pixel text-[8px] tabular-nums">{save.buttonScale}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={130}
                  step={5}
                  value={save.buttonScale}
                  disabled={!save.showTouchControls}
                  onChange={(e) => onUpdate({ buttonScale: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#24324a] accent-amber-400 disabled:opacity-40"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] text-slate-200">
                  <span>Visibilidade</span>
                  <span className="font-pixel text-[8px] tabular-nums">{save.buttonOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={save.buttonOpacity}
                  disabled={!save.showTouchControls}
                  onChange={(e) => onUpdate({ buttonOpacity: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#24324a] accent-cyan-400 disabled:opacity-40"
                />
              </div>
            </div>

            {/* Swap hands toggle */}
            <button
              type="button"
              onClick={() => {
                sound.click();
                onUpdate({ swapHands: !save.swapHands });
              }}
              className={`flex cursor-pointer items-center justify-between rounded-[5px] border px-3 py-1.5 text-xs font-semibold ${
                save.swapHands
                  ? 'border-violet-400 bg-violet-950/50 text-violet-100'
                  : 'border-[#35445e] bg-[#131b2b] text-slate-300'
              }`}
            >
              <span>Inverter lados (Canhoto)</span>
              <span className="font-pixel text-[7px]">{save.swapHands ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* Visual Quality Selector (Básico / Bonito / Vibrante) */}
          <div className="flex flex-col gap-2.5 rounded-[6px] border border-[#2d3b54] bg-[#0e1522] p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-pixel text-[9px] text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                VISUAIS / GRÁFICOS
              </span>
              <span className="font-pixel text-[7px] uppercase text-cyan-300">
                {save.graphicsQuality === 'basico'
                  ? 'OPACO'
                  : save.graphicsQuality === 'bonito'
                  ? '50/50'
                  : '100% MÁX'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {([
                {
                  id: 'basico' as GraphicsQuality,
                  label: 'Básico',
                  desc: 'Cor opaca e sem brilho extra',
                  active: 'border-slate-300 bg-slate-800/70 text-white',
                },
                {
                  id: 'bonito' as GraphicsQuality,
                  label: 'Bonito',
                  desc: 'Metade/metade com luz suave',
                  active: 'border-cyan-400 bg-cyan-950/60 text-cyan-100',
                },
                {
                  id: 'vibrante' as GraphicsQuality,
                  label: 'Vibrante',
                  desc: 'Todo o brilho, cor viva e olhos',
                  active: 'border-amber-300 bg-amber-950/60 text-amber-100',
                },
              ]).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    sound.click();
                    onUpdate({
                      graphicsQuality: opt.id,
                      fancyEffects: opt.id !== 'basico',
                    });
                  }}
                  className={`cursor-pointer rounded-[5px] border-2 p-2 text-center transition-colors ${
                    save.graphicsQuality === opt.id
                      ? opt.active
                      : 'border-[#35445e] bg-[#131b2b] text-slate-300 hover:border-[#5a6c8f]'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="mt-0.5 text-[9.5px] leading-tight text-slate-400">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Story Toggle */}
          <button
            type="button"
            onClick={() => onUpdate({ showStory: !save.showStory })}
            className={`flex cursor-pointer items-center justify-between rounded-[5px] border-2 px-3 py-2 text-xs font-semibold ${
              save.showStory
                ? 'border-rose-400 bg-rose-950/55 text-rose-100'
                : 'border-[#35445e] bg-[#131b2b] text-slate-400'
            }`}
          >
            <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" /> Modo História (falas animadas)</span>
            <span className="font-pixel text-[7px]">{save.showStory ? 'ON' : 'OFF'}</span>
          </button>

          {/* Difficulty */}
          <div>
            <div className="mb-2 font-pixel text-[9px] text-amber-200">DIFICULDADE</div>
            <div className="grid grid-cols-3 gap-2">
              {difficulties.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onUpdate({ difficulty: d.id })}
                  className={`cursor-pointer rounded-[5px] border-2 p-2 text-center transition-colors ${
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
              <div className="flex justify-between"><span className="text-slate-400">Mover</span><span className="font-pixel text-[7px] text-amber-200">A/D · ←/→</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Pular</span><span className="font-pixel text-[7px] text-amber-200">ESPAÇO · W</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Escada</span><span className="font-pixel text-[7px] text-amber-200">W/S · ↑/↓</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Espada</span><span className="font-pixel text-[7px] text-amber-200">J · Z · CLIQUE</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Escudo</span><span className="font-pixel text-[7px] text-sky-300">SHIFT · K · X</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Poderes</span><span className="font-pixel text-[7px] text-emerald-300">1 · 2 · 3 · 4</span></div>
            </div>
          </div>

          {/* Save Progress Section */}
          <div className="flex flex-col gap-2.5 rounded-[6px] border border-[#2d3b54] bg-[#0e1522] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel text-[9px] text-amber-200">SALVAR PROGRESSO</span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-sky-300">
                <User className="h-3.5 w-3.5" />
                {accountName}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  onUpdate({ autoSave: !save.autoSave });
                }}
                className={`flex cursor-pointer items-center justify-between rounded-[5px] border-2 px-3 py-2 text-xs font-semibold ${
                  save.autoSave
                    ? 'border-emerald-400 bg-emerald-950/55 text-emerald-100'
                    : 'border-[#35445e] bg-[#131b2b] text-slate-300'
                }`}
              >
                <span>Salvar automático</span>
                <span className="font-pixel text-[7px]">{save.autoSave ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={handleManualSave}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[5px] border-2 px-3 py-2 text-xs font-bold transition-colors ${
                  savedNotice
                    ? 'border-emerald-300 bg-emerald-800/70 text-emerald-50'
                    : 'border-amber-400/80 bg-amber-950/55 text-amber-100 hover:bg-amber-900/65'
                }`}
              >
                {savedNotice ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Progresso salvo!
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    Salvar agora
                  </>
                )}
              </button>
            </div>
            <p className="text-[10px] text-slate-400">
              {save.autoSave
                ? 'Seu progresso nesta conta é salvo automaticamente ao concluir fases e ajustar opções.'
                : 'Modo manual: clique em "Salvar agora" quando quiser gravar seu progresso nesta conta.'}
            </p>
          </div>

          <div className="flex justify-end">
            <WoodenButton
              variant="gold"
              size="sm"
              onClick={() => {
                onSaveNow();
                onClose();
              }}
            >
              SALVAR E FECHAR
            </WoodenButton>
          </div>
        </div>
      </div>
    </div>
  );
}
