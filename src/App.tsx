import { useCallback, useEffect, useRef, useState } from 'react';
import { Crown, Skull, Trophy } from 'lucide-react';
import {
  CANVAS_H,
  CANVAS_W,
  GameScreen,
  HudSnapshot,
  SaveData,
} from './game/types';
import { GameEngine } from './game/engine';
import { sound } from './game/audio';
import { LEVELS } from './game/levels';
import { TitleScreen } from './components/TitleScreen';
import { HudOverlay } from './components/HudOverlay';
import { PhaseMenuModal } from './components/PhaseMenuModal';
import { ControlsModal } from './components/ControlsModal';
import { WoodenButton } from './components/WoodenButton';
import { TouchControls } from './components/TouchControls';

const SAVE_KEY = 'as_cavernas_perdidas_save_v1';

const DEFAULT_SAVE: SaveData = {
  unlockedPhase: 1,
  completedPhases: [],
  bestScore: 0,
  totalGems: 0,
  heroLevel: 1,
  difficulty: 'normal',
  soundEnabled: true,
  musicEnabled: true,
  showTouchControls: false,
  phaseBestScores: {},
};

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      completedPhases: Array.isArray(parsed.completedPhases) ? parsed.completedPhases : [],
      phaseBestScores: parsed.phaseBestScores || {},
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

function persistSave(data: SaveData) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [save, setSave] = useState<SaveData>(() => {
    const s = loadSave();
    sound.setSoundEnabled(s.soundEnabled);
    sound.setMusicEnabled(s.musicEnabled);
    return s;
  });
  const [showPhaseMenu, setShowPhaseMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activePhaseId, setActivePhaseId] = useState(1);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [runStats, setRunStats] = useState<{ score: number; gems: number; coins: number; level: number }>({
    score: 0,
    gems: 0,
    coins: 0,
    level: 1,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const saveRef = useRef<SaveData>(save);
  saveRef.current = save;

  const updateSave = useCallback((patch: Partial<SaveData>) => {
    setSave((prev) => {
      const next = { ...prev, ...patch };
      if (patch.soundEnabled !== undefined) sound.setSoundEnabled(patch.soundEnabled);
      if (patch.musicEnabled !== undefined) {
        sound.setMusicEnabled(patch.musicEnabled);
        if (patch.musicEnabled && screen === 'PLAYING') {
          sound.startMusic(activePhaseId === 10);
        }
      }
      persistSave(next);
      return next;
    });
  }, [screen, activePhaseId]);

  const initEngineIfNeeded = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    if (engineRef.current) return engineRef.current;

    const eng = new GameEngine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onPhaseClear: (phaseId, stats) => {
        setRunStats(stats);
        setSave((prev) => {
          const completed = prev.completedPhases.includes(phaseId)
            ? prev.completedPhases
            : [...prev.completedPhases, phaseId];
          const nextUnlocked = Math.min(10, Math.max(prev.unlockedPhase, phaseId + 1));
          const prevPhaseBest = prev.phaseBestScores[phaseId] || 0;
          const next: SaveData = {
            ...prev,
            unlockedPhase: nextUnlocked,
            completedPhases: completed,
            bestScore: Math.max(prev.bestScore, stats.score),
            totalGems: prev.totalGems + stats.gems,
            heroLevel: Math.max(prev.heroLevel, stats.level),
            phaseBestScores: {
              ...prev.phaseBestScores,
              [phaseId]: Math.max(prevPhaseBest, stats.score),
            },
          };
          persistSave(next);
          return next;
        });
        setScreen('PHASE_CLEAR');
      },
      onVictory: (stats) => {
        setRunStats(stats);
        setSave((prev) => {
          const completed = prev.completedPhases.includes(10)
            ? prev.completedPhases
            : [...prev.completedPhases, 10];
          const next: SaveData = {
            ...prev,
            unlockedPhase: 10,
            completedPhases: completed,
            bestScore: Math.max(prev.bestScore, stats.score),
            totalGems: prev.totalGems + stats.gems,
            heroLevel: Math.max(prev.heroLevel, stats.level),
            phaseBestScores: {
              ...prev.phaseBestScores,
              10: Math.max(prev.phaseBestScores[10] || 0, stats.score),
            },
          };
          persistSave(next);
          return next;
        });
        setScreen('VICTORY');
      },
      onGameOver: (phaseId, stats) => {
        setRunStats(stats);
        setSave((prev) => {
          const next: SaveData = {
            ...prev,
            bestScore: Math.max(prev.bestScore, stats.score),
            phaseBestScores: {
              ...prev.phaseBestScores,
              [phaseId]: Math.max(prev.phaseBestScores[phaseId] || 0, stats.score),
            },
          };
          persistSave(next);
          return next;
        });
        setScreen('GAME_OVER');
      },
    });
    engineRef.current = eng;
    return eng;
  }, []);

  const launchPhase = useCallback((phaseId: number, keepStats = false) => {
    sound.unlock();
    setShowPhaseMenu(false);
    setShowSettings(false);
    setActivePhaseId(phaseId);
    setScreen('PLAYING');
    requestAnimationFrame(() => {
      const eng = initEngineIfNeeded();
      if (eng) {
        eng.start(phaseId, saveRef.current.difficulty, keepStats ? runStats.level : 1, keepStats);
      }
    });
  }, [initEngineIfNeeded, runStats.level]);

  const handlePauseToggle = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (screen === 'PLAYING') {
      eng.pause();
      setScreen('PAUSED');
      sound.click();
    } else if (screen === 'PAUSED') {
      eng.resume();
      setScreen('PLAYING');
      sound.click();
    }
  }, [screen]);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.stop();
    setShowPhaseMenu(false);
    setShowSettings(false);
    setScreen('TITLE_MENU');
    sound.click();
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      const code = e.code;

      // Global pause toggle
      if ((code === 'Escape' || code === 'KeyP') && (screen === 'PLAYING' || screen === 'PAUSED')) {
        e.preventDefault();
        if (showSettings) {
          setShowSettings(false);
          return;
        }
        handlePauseToggle();
        return;
      }

      if (screen === 'TITLE_MENU') {
        if (code === 'Enter' || code === 'Space') {
          e.preventDefault();
          launchPhase(1, false);
        }
        return;
      }

      if (screen !== 'PLAYING' || !eng) return;

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
        e.preventDefault();
      }

      switch (code) {
        case 'ArrowLeft':
        case 'KeyA':
          eng.input.left = true;
          break;
        case 'ArrowRight':
        case 'KeyD':
          eng.input.right = true;
          break;
        case 'ArrowUp':
        case 'KeyW':
          eng.input.up = true;
          if (!e.repeat) eng.input.jumpPressed = true;
          eng.input.jump = true;
          break;
        case 'ArrowDown':
        case 'KeyS':
          eng.input.down = true;
          break;
        case 'Space':
          if (!e.repeat) eng.input.jumpPressed = true;
          eng.input.jump = true;
          break;
        case 'KeyJ':
        case 'KeyZ':
          if (!e.repeat) eng.input.attackPressed = true;
          eng.input.attack = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyK':
        case 'KeyX':
        case 'KeyE':
          eng.input.shield = true;
          break;
        case 'Digit1':
          if (!e.repeat) eng.input.firePressed = true;
          break;
        case 'Digit2':
          if (!e.repeat) eng.input.icePressed = true;
          break;
        case 'Digit3':
          if (!e.repeat) eng.input.healPressed = true;
          break;
        case 'Digit4':
          if (!e.repeat) eng.input.teleportPressed = true;
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng) return;
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          eng.input.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          eng.input.right = false;
          break;
        case 'ArrowUp':
        case 'KeyW':
          eng.input.up = false;
          eng.input.jump = false;
          break;
        case 'ArrowDown':
        case 'KeyS':
          eng.input.down = false;
          break;
        case 'Space':
          eng.input.jump = false;
          break;
        case 'KeyJ':
        case 'KeyZ':
          eng.input.attack = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyK':
        case 'KeyX':
        case 'KeyE':
          eng.input.shield = false;
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [screen, showSettings, handlePauseToggle, launchPhase]);

  // Cleanup engine on unmount
  useEffect(() => {
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, []);

  const currentLevel = LEVELS.find((l) => l.id === activePhaseId) || LEVELS[0];
  const isPlayingOrOverlay =
    screen === 'PLAYING' ||
    screen === 'PAUSED' ||
    screen === 'PHASE_CLEAR' ||
    screen === 'VICTORY' ||
    screen === 'GAME_OVER';

  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[#0a0d16]">
      {/* ── TITLE SCREEN (Uses user's gorgeous cliff/cavern drawing!) ── */}
      {screen === 'TITLE_MENU' && (
        <TitleScreen
          onStart={() => launchPhase(1, false)}
          onOpenMenu={() => setShowPhaseMenu(true)}
          onExit={() => setScreen('EXIT_SCREEN')}
          onOpenSettings={() => setShowSettings(true)}
          soundEnabled={save.soundEnabled}
          onToggleSound={() => updateSave({ soundEnabled: !save.soundEnabled })}
          unlockedPhase={save.unlockedPhase}
        />
      )}

      {/* ── EXIT SCREEN ── */}
      {screen === 'EXIT_SCREEN' && (
        <div className="pixel-panel flex max-w-md flex-col items-center gap-4 rounded-[6px] p-8 text-center">
          <h2 className="font-pixel text-sm text-amber-300">ATÉ A PRÓXIMA!</h2>
          <p className="text-sm text-slate-300">
            Seu progresso em As Cavernas Perdidas foi salvo automaticamente.
          </p>
          <p className="font-pixel text-[10px] text-emerald-300 tabular-nums">
            RECORDE: {save.bestScore} · FASES: {save.completedPhases.length}/10
          </p>
          <WoodenButton variant="gold" size="md" onClick={() => setScreen('TITLE_MENU')}>
            VOLTAR AO TÍTULO
          </WoodenButton>
        </div>
      )}

      {/* ── ACTIVE GAME CANVAS & HUD ── */}
      <div
        className={`relative flex h-full w-full items-center justify-center bg-[#090d14] ${
          isPlayingOrOverlay ? 'block' : 'hidden'
        }`}
      >
        <div className="relative flex h-full w-full items-center justify-center p-0 sm:p-2">
          <div className="relative aspect-video w-full max-h-full max-w-full overflow-hidden border-0 sm:border-2 border-[#35445e] shadow-[0_20px_70px_rgba(0,0,0,0.85)]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onMouseDown={(e) => {
                if (screen !== 'PLAYING') return;
                if (e.button === 0) engineRef.current?.triggerAttack();
                if (e.button === 2 && engineRef.current) engineRef.current.input.shield = true;
              }}
              onMouseUp={(e) => {
                if (e.button === 2 && engineRef.current) engineRef.current.input.shield = false;
              }}
              onContextMenu={(e) => e.preventDefault()}
              className="pixel-canvas block h-full w-full cursor-crosshair"
            />

            {/* Persistent RPG HUD */}
            {hud && isPlayingOrOverlay && (
              <HudOverlay
                hud={hud}
                soundEnabled={save.soundEnabled}
                onToggleSound={() => updateSave({ soundEnabled: !save.soundEnabled })}
                onPause={handlePauseToggle}
                onCastPower={(p) => engineRef.current?.triggerPower(p)}
                onShieldStart={() => {
                  if (engineRef.current) engineRef.current.input.shield = true;
                }}
                onShieldEnd={() => {
                  if (engineRef.current) engineRef.current.input.shield = false;
                }}
                onAttack={() => engineRef.current?.triggerAttack()}
              />
            )}

            {/* Optional Touch Controls */}
            {screen === 'PLAYING' && save.showTouchControls && (
              <TouchControls engineRef={engineRef} />
            )}

            {/* Subtle Desktop Key Hint on bottom corner */}
            {screen === 'PLAYING' && !save.showTouchControls && (
              <div className="pointer-events-none hidden lg:block absolute bottom-2 right-3 text-[9px] font-rpg text-slate-300/70">
                A/D Mover · Espaço Pulo · J Espada · Shift Escudo · 1–4 Poderes
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── PAUSE MODAL ── */}
      {screen === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]">
          <div className="pixel-panel flex w-full max-w-sm flex-col items-center gap-4 rounded-[6px] p-6 text-center">
            <h2 className="font-pixel text-base text-amber-300">PAUSE</h2>
            <p className="text-xs text-slate-300">
              Fase {activePhaseId}: {currentLevel.name}
            </p>
            <div className="flex w-full flex-col gap-2.5">
              <WoodenButton variant="gold" size="md" onClick={handlePauseToggle}>
                PLAY
              </WoodenButton>
              <WoodenButton
                variant="wood"
                size="md"
                onClick={() => {
                  engineRef.current?.restartCurrentPhase();
                  setScreen('PLAYING');
                }}
              >
                REINICIAR FASE
              </WoodenButton>
              <WoodenButton variant="wood" size="md" onClick={() => setShowPhaseMenu(true)}>
                MENU
              </WoodenButton>
              <WoodenButton variant="wood" size="sm" onClick={() => setShowSettings(true)}>
                CONTROLES E SOM
              </WoodenButton>
              <WoodenButton variant="red" size="sm" onClick={handleReturnTitle}>
                EXIT
              </WoodenButton>
            </div>
          </div>
        </div>
      )}

      {/* ── PHASE CLEAR MODAL ── */}
      {screen === 'PHASE_CLEAR' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]">
          <div className="pixel-panel flex w-full max-w-md flex-col items-center gap-4 rounded-[6px] p-7 text-center">
            <Trophy className="h-10 w-10 text-amber-300" />
            <h2 className="font-pixel text-sm sm:text-base text-emerald-300">
              FASE {activePhaseId} CONCLUÍDA!
            </h2>
            <p className="text-sm text-slate-200">
              {currentLevel.name} foi limpa de todos os vilões.
            </p>
            <div className="flex items-center gap-4 font-pixel text-[10px] text-amber-200 tabular-nums border-y border-[#35445e] py-2.5 w-full justify-center">
              <span>PTS: {runStats.score}</span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-300">GEMAS: {runStats.gems}</span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-300">NV.{runStats.level}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <WoodenButton variant="gold" size="md" onClick={() => launchPhase(activePhaseId + 1, true)}>
                FASE {activePhaseId + 1} →
              </WoodenButton>
              <WoodenButton variant="wood" size="md" onClick={() => setShowPhaseMenu(true)}>
                MENU
              </WoodenButton>
            </div>
          </div>
        </div>
      )}

      {/* ── VICTORY MODAL (Completed Fase 10!) ── */}
      {screen === 'VICTORY' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]">
          <div className="pixel-panel flex w-full max-w-md flex-col items-center gap-4 rounded-[6px] p-8 text-center">
            <Crown className="h-12 w-12 text-amber-300 animate-float-slow" />
            <h2 className="font-pixel text-base text-amber-300">VITÓRIA LENDÁRIA!</h2>
            <p className="text-sm text-slate-200">
              Você derrotou a Besta da Caverna e atravessou o Portal Perdido de todas as 10 fases!
            </p>
            <div className="flex items-center gap-4 font-pixel text-[10px] text-amber-200 tabular-nums border-y border-[#35445e] py-3 w-full justify-center">
              <span>PTS: {runStats.score}</span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-300">GEMAS: {runStats.gems}</span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-300">NV.{runStats.level}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <WoodenButton variant="gold" size="md" onClick={() => launchPhase(1, false)}>
                JOGAR NOVAMENTE
              </WoodenButton>
              <WoodenButton variant="wood" size="md" onClick={() => setShowPhaseMenu(true)}>
                MENU
              </WoodenButton>
            </div>
          </div>
        </div>
      )}

      {/* ── GAME OVER MODAL (0 Lives remaining) ── */}
      {screen === 'GAME_OVER' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]">
          <div className="pixel-panel flex w-full max-w-md flex-col items-center gap-4 rounded-[6px] p-8 text-center">
            <Skull className="h-11 w-11 text-rose-400" />
            <h2 className="font-pixel text-base text-rose-400">DERROTA</h2>
            <p className="text-sm text-slate-200">
              Suas vidas acabaram na Fase {activePhaseId}: {currentLevel.name}.
            </p>
            <div className="flex items-center gap-4 font-pixel text-[10px] text-amber-200 tabular-nums border-y border-[#35445e] py-2.5 w-full justify-center">
              <span>PTS: {runStats.score}</span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-300">GEMAS: {runStats.gems}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <WoodenButton variant="gold" size="md" onClick={() => launchPhase(activePhaseId, false)}>
                TENTAR DE NOVO
              </WoodenButton>
              <WoodenButton variant="wood" size="md" onClick={() => setShowPhaseMenu(true)}>
                MENU
              </WoodenButton>
              <WoodenButton variant="red" size="sm" onClick={handleReturnTitle}>
                EXIT
              </WoodenButton>
            </div>
          </div>
        </div>
      )}

      {/* ── PHASE MENU MODAL ── */}
      {showPhaseMenu && (
        <PhaseMenuModal
          save={save}
          currentPhaseId={activePhaseId}
          onSelectPhase={(id) => launchPhase(id, false)}
          onClose={() => setShowPhaseMenu(false)}
          onUnlockAll={() => updateSave({ unlockedPhase: 10 })}
          onResetProgress={() => {
            persistSave(DEFAULT_SAVE);
            setSave(DEFAULT_SAVE);
            sound.click();
          }}
        />
      )}

      {/* ── SETTINGS / CONTROLS MODAL ── */}
      {showSettings && (
        <ControlsModal
          save={save}
          onUpdate={updateSave}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
