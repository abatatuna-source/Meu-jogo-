import { useCallback, useEffect, useRef, useState } from 'react';
import { Crown, Skull, Trophy } from 'lucide-react';
import {
  CANVAS_H,
  CANVAS_W,
  GameScreen,
  getUpgradeCost,
  HudSnapshot,
  MAX_STAT_LEVEL,
  SaveData,
  UpgradeKey,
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
import { StoryDialogue } from './components/StoryDialogue';
import { UpgradesModal } from './components/UpgradesModal';
import { AccountLockModal } from './components/AccountLockModal';
import { PHASE_CLEAR_STORIES, PHASE_STORIES, StoryLine, VICTORY_STORY } from './game/story';
import {
  AccountSecurity,
  AccountsStore,
  createAccount,
  deleteAccount,
  getActiveAccount,
  hasAccountLock,
  loadAccountsStore,
  persistAccountsStore,
  resetAccountProgress,
  switchAccount,
  updateAccountCharacterName,
  updateAccountSave,
  updateAccountSecurity,
} from './game/accounts';

function applyAudioAndVisualPrefs(s: SaveData, eng?: GameEngine | null) {
  sound.setSoundEnabled(s.soundEnabled);
  sound.setMusicEnabled(s.musicEnabled);
  sound.setMusicVolume(s.musicVolume);
  sound.setSfxVolume(s.sfxVolume);
  eng?.setGraphicsQuality(s.graphicsQuality);
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [accountsStore, setAccountsStore] = useState<AccountsStore>(() => {
    const loaded = loadAccountsStore();
    applyAudioAndVisualPrefs(getActiveAccount(loaded).save);
    return loaded;
  });
  const activeAccount = getActiveAccount(accountsStore);
  const save = activeAccount.save;

  const [showPhaseMenu, setShowPhaseMenu] = useState(false);
  const [menuStartInCreate, setMenuStartInCreate] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showUpgrades, setShowUpgrades] = useState(false);
  const [startupLocked, setStartupLocked] = useState<boolean>(() =>
    hasAccountLock(getActiveAccount(accountsStore))
  );
  const [pendingSwitchId, setPendingSwitchId] = useState<string | null>(null);
  const [activePhaseId, setActivePhaseId] = useState(1);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [storyLines, setStoryLines] = useState<StoryLine[] | null>(null);
  const [runStats, setRunStats] = useState<{ score: number; gems: number; coins: number; level: number }>({
    score: 0,
    gems: 0,
    coins: 0,
    level: 1,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const storeRef = useRef<AccountsStore>(accountsStore);
  storeRef.current = accountsStore;
  const saveRef = useRef<SaveData>(save);
  saveRef.current = save;

  const updateSave = useCallback((patch: Partial<SaveData>) => {
    setAccountsStore((prevStore) => {
      const current = getActiveAccount(prevStore);
      const nextSave: SaveData = { ...current.save, ...patch };
      if (patch.soundEnabled !== undefined) sound.setSoundEnabled(patch.soundEnabled);
      if (patch.musicVolume !== undefined) sound.setMusicVolume(patch.musicVolume);
      if (patch.sfxVolume !== undefined) sound.setSfxVolume(patch.sfxVolume);
      if (patch.fancyEffects !== undefined) engineRef.current?.setFancyEffects(patch.fancyEffects);
      if (patch.graphicsQuality !== undefined) engineRef.current?.setGraphicsQuality(patch.graphicsQuality);
      if (patch.musicEnabled !== undefined) {
        sound.setMusicEnabled(patch.musicEnabled);
        if (patch.musicEnabled && screen === 'PLAYING') {
          sound.startMusic(
            activePhaseId === 10 ? 'boss' : activePhaseId === 6 || activePhaseId === 7 ? 'crystal' : 'cave'
          );
        } else if (patch.musicEnabled && screen === 'TITLE_MENU') {
          sound.startMusic('title');
        }
      }
      const nextStore = updateAccountSave(prevStore, current.id, nextSave);
      if (nextSave.autoSave || patch.autoSave !== undefined) {
        persistAccountsStore(nextStore);
      }
      return nextStore;
    });
  }, [screen, activePhaseId]);

  const handleSaveNow = useCallback(() => {
    persistAccountsStore(storeRef.current);
  }, []);

  const handleCreateAccount = useCallback(
    (name: string, options?: { characterName?: string; security?: AccountSecurity }) => {
      sound.click();
      setAccountsStore((prevStore) => {
        // Save existing account progress before switching to the new one
        persistAccountsStore(prevStore);
        const nextStore = createAccount(prevStore, name, options);
        persistAccountsStore(nextStore);
        applyAudioAndVisualPrefs(getActiveAccount(nextStore).save, engineRef.current);
        return nextStore;
      });
      setStartupLocked(false);
      setPendingSwitchId(null);
      setMenuStartInCreate(false);
      engineRef.current?.stop();
      setStoryLines(null);
      setHud(null);
      setActivePhaseId(1);
      setRunStats({ score: 0, gems: 0, coins: 0, level: 1 });
      setScreen('TITLE_MENU');
    },
    []
  );

  const performSwitchAccount = useCallback((accountId: string) => {
    sound.click();
    setAccountsStore((prevStore) => {
      const nextStore = switchAccount(prevStore, accountId);
      persistAccountsStore(nextStore);
      applyAudioAndVisualPrefs(getActiveAccount(nextStore).save, engineRef.current);
      return nextStore;
    });
    setStartupLocked(false);
    setPendingSwitchId(null);
    engineRef.current?.stop();
    setStoryLines(null);
    setHud(null);
    setShowUpgrades(false);
    setScreen('TITLE_MENU');
  }, []);

  const handleSwitchAccount = useCallback(
    (accountId: string) => {
      const target = storeRef.current.accounts.find((a) => a.id === accountId);
      if (!target) return;
      if (hasAccountLock(target)) {
        setPendingSwitchId(accountId);
        return;
      }
      performSwitchAccount(accountId);
    },
    [performSwitchAccount]
  );

  const handleRenameCharacter = useCallback((accountId: string, characterName: string) => {
    setAccountsStore((prevStore) => {
      const nextStore = updateAccountCharacterName(prevStore, accountId, characterName);
      persistAccountsStore(nextStore);
      return nextStore;
    });
  }, []);

  const handleUpdateSecurity = useCallback((accountId: string, security: AccountSecurity | undefined) => {
    setAccountsStore((prevStore) => {
      const nextStore = updateAccountSecurity(prevStore, accountId, security);
      persistAccountsStore(nextStore);
      return nextStore;
    });
  }, []);

  const syncEngineProgressionToSave = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const prog = eng.getProgression();
    setAccountsStore((prevStore) => {
      const current = getActiveAccount(prevStore);
      const nextSave: SaveData = {
        ...current.save,
        heroLevel: Math.max(current.save.heroLevel, prog.level),
        heroXp: prog.xp,
        xpBank: prog.xpBank,
        upgrades: prog.upgrades,
      };
      const nextStore = updateAccountSave(prevStore, current.id, nextSave);
      if (nextSave.autoSave) persistAccountsStore(nextStore);
      return nextStore;
    });
  }, []);

  const handleOpenUpgrades = useCallback(() => {
    if (screen === 'PLAYING' || screen === 'PAUSED') {
      syncEngineProgressionToSave();
    }
    setShowUpgrades(true);
    sound.click();
  }, [screen, syncEngineProgressionToSave]);

  const handleBuyUpgrade = useCallback((key: UpgradeKey, count: number) => {
    setAccountsStore((prevStore) => {
      const current = getActiveAccount(prevStore);
      const prev = current.save;
      let xpBank = prev.xpBank;
      let lvl = prev.upgrades[key] || 0;
      let bought = 0;

      for (let i = 0; i < count; i++) {
        if (lvl >= MAX_STAT_LEVEL) break;
        const cost = getUpgradeCost(lvl);
        if (xpBank < cost) break;
        xpBank -= cost;
        lvl += 1;
        bought += 1;
      }

      if (bought === 0) return prevStore;

      const nextUpgrades = { ...prev.upgrades, [key]: lvl };
      const nextSave: SaveData = {
        ...prev,
        xpBank,
        upgrades: nextUpgrades,
      };
      const nextStore = updateAccountSave(prevStore, current.id, nextSave);
      if (nextSave.autoSave) persistAccountsStore(nextStore);
      engineRef.current?.syncProgression({
        level: nextSave.heroLevel,
        xp: nextSave.heroXp,
        xpBank: nextSave.xpBank,
        upgrades: nextSave.upgrades,
      });
      return nextStore;
    });
  }, []);

  const handleDeleteAccount = useCallback((accountId: string) => {
    sound.click();
    setAccountsStore((prevStore) => {
      const nextStore = deleteAccount(prevStore, accountId);
      persistAccountsStore(nextStore);
      applyAudioAndVisualPrefs(getActiveAccount(nextStore).save, engineRef.current);
      return nextStore;
    });
    if (storeRef.current.activeAccountId === accountId) {
      engineRef.current?.stop();
      setStoryLines(null);
      setHud(null);
      setScreen('TITLE_MENU');
    }
  }, []);

  const initEngineIfNeeded = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    if (engineRef.current) return engineRef.current;

    const eng = new GameEngine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onPhaseClear: (phaseId, stats) => {
        setRunStats(stats);
        setAccountsStore((prevStore) => {
          const current = getActiveAccount(prevStore);
          const prev = current.save;
          const completed = prev.completedPhases.includes(phaseId)
            ? prev.completedPhases
            : [...prev.completedPhases, phaseId];
          const nextUnlocked = Math.min(10, Math.max(prev.unlockedPhase, phaseId + 1));
          const prevPhaseBest = prev.phaseBestScores[phaseId] || 0;
          const nextSave: SaveData = {
            ...prev,
            unlockedPhase: nextUnlocked,
            completedPhases: completed,
            bestScore: Math.max(prev.bestScore, stats.score),
            totalGems: prev.totalGems + stats.gems,
            heroLevel: Math.max(prev.heroLevel, stats.level),
            heroXp: stats.xp,
            xpBank: stats.xpBank,
            phaseBestScores: {
              ...prev.phaseBestScores,
              [phaseId]: Math.max(prevPhaseBest, stats.score),
            },
          };
          const nextStore = updateAccountSave(prevStore, current.id, nextSave);
          if (nextSave.autoSave) persistAccountsStore(nextStore);
          return nextStore;
        });
        setScreen('PHASE_CLEAR');
        const clearLines = saveRef.current.showStory ? PHASE_CLEAR_STORIES[phaseId] : undefined;
        setStoryLines(clearLines && clearLines.length > 0 ? clearLines : null);
      },
      onVictory: (stats) => {
        setRunStats(stats);
        setAccountsStore((prevStore) => {
          const current = getActiveAccount(prevStore);
          const prev = current.save;
          const completed = prev.completedPhases.includes(10)
            ? prev.completedPhases
            : [...prev.completedPhases, 10];
          const nextSave: SaveData = {
            ...prev,
            unlockedPhase: 10,
            completedPhases: completed,
            bestScore: Math.max(prev.bestScore, stats.score),
            totalGems: prev.totalGems + stats.gems,
            heroLevel: Math.max(prev.heroLevel, stats.level),
            heroXp: stats.xp,
            xpBank: stats.xpBank,
            phaseBestScores: {
              ...prev.phaseBestScores,
              10: Math.max(prev.phaseBestScores[10] || 0, stats.score),
            },
          };
          const nextStore = updateAccountSave(prevStore, current.id, nextSave);
          if (nextSave.autoSave) persistAccountsStore(nextStore);
          return nextStore;
        });
        setScreen('VICTORY');
        setStoryLines(saveRef.current.showStory ? VICTORY_STORY : null);
      },
      onGameOver: (phaseId, stats) => {
        setRunStats(stats);
        setAccountsStore((prevStore) => {
          const current = getActiveAccount(prevStore);
          const prev = current.save;
          const nextSave: SaveData = {
            ...prev,
            bestScore: Math.max(prev.bestScore, stats.score),
            heroLevel: Math.max(prev.heroLevel, stats.level),
            heroXp: stats.xp,
            xpBank: stats.xpBank,
            phaseBestScores: {
              ...prev.phaseBestScores,
              [phaseId]: Math.max(prev.phaseBestScores[phaseId] || 0, stats.score),
            },
          };
          const nextStore = updateAccountSave(prevStore, current.id, nextSave);
          if (nextSave.autoSave) persistAccountsStore(nextStore);
          return nextStore;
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
    setShowUpgrades(false);
    setActivePhaseId(phaseId);
    setScreen('PLAYING');
    const lines = saveRef.current.showStory ? PHASE_STORIES[phaseId] : undefined;
    setStoryLines(lines && lines.length > 0 ? lines : null);
    requestAnimationFrame(() => {
      const eng = initEngineIfNeeded();
      if (eng) {
        const s = saveRef.current;
        eng.setGraphicsQuality(s.graphicsQuality);
        eng.start(
          phaseId,
          s.difficulty,
          {
            level: s.heroLevel,
            xp: s.heroXp,
            xpBank: s.xpBank,
            upgrades: s.upgrades,
          },
          keepStats
        );
        if (lines && lines.length > 0) {
          eng.pause();
        }
      }
    });
  }, [initEngineIfNeeded]);

  const handlePauseToggle = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (screen === 'PLAYING') {
      eng.pause();
      syncEngineProgressionToSave();
      setScreen('PAUSED');
      sound.click();
    } else if (screen === 'PAUSED') {
      eng.resume();
      setScreen('PLAYING');
      sound.click();
    }
  }, [screen, syncEngineProgressionToSave]);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.stop();
    setShowPhaseMenu(false);
    setShowSettings(false);
    setStoryLines(null);
    setScreen('TITLE_MENU');
    sound.click();
    sound.startMusic('title');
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
        if (startupLocked || pendingSwitchId || showPhaseMenu || showSettings) return;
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
  }, [screen, showSettings, showPhaseMenu, startupLocked, pendingSwitchId, handlePauseToggle, launchPhase]);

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
          onOpenMenu={() => {
            setMenuStartInCreate(false);
            setShowPhaseMenu(true);
          }}
          onExit={() => setScreen('EXIT_SCREEN')}
          onOpenSettings={() => setShowSettings(true)}
          soundEnabled={save.soundEnabled}
          onToggleSound={() => updateSave({ soundEnabled: !save.soundEnabled })}
          unlockedPhase={save.unlockedPhase}
          characterName={activeAccount.characterName}
        />
      )}

      {/* ── EXIT SCREEN ── */}
      {screen === 'EXIT_SCREEN' && (
        <div className="pixel-panel flex max-w-md flex-col items-center gap-4 rounded-[6px] p-8 text-center">
          <h2 className="font-pixel text-sm text-amber-300">ATÉ A PRÓXIMA!</h2>
          <p className="text-sm text-slate-300">
            {save.autoSave
              ? `O progresso da conta "${activeAccount.name}" foi salvo automaticamente.`
              : `Conta ativa: "${activeAccount.name}". Lembre-se de usar "Salvar agora" nas configurações se quiser gravar alterações manuais.`}
          </p>
          <p className="font-pixel text-[10px] text-emerald-300 tabular-nums">
            RECORDE: {save.bestScore} · FASES: {save.completedPhases.length}/10
          </p>
          <WoodenButton variant="gold" size="md" onClick={() => setScreen('TITLE_MENU')}>
            VOLTAR AO TÍTULO
          </WoodenButton>
        </div>
      )}

      {/* ── ACTIVE GAME CANVAS, HUD & DOCKED CONTROLS BAR BELOW ── */}
      <div
        className={`relative h-full w-full flex-col items-center justify-between bg-[#090d14] ${
          isPlayingOrOverlay ? 'flex' : 'hidden'
        }`}
      >
        {/* Top/Center Game Viewport (100% unobstructed by movement controls!) */}
        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center p-0 sm:p-1.5">
          <div className="relative aspect-video max-h-full max-w-full overflow-hidden border-0 sm:border-2 border-[#35445e] shadow-[0_14px_45px_rgba(0,0,0,0.85)]">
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
              className={`pixel-canvas block h-full w-full cursor-crosshair transition-[filter] duration-200 ${
                save.graphicsQuality === 'vibrante'
                  ? 'saturate-[1.28] contrast-[1.08] brightness-[1.06]'
                  : save.graphicsQuality === 'bonito'
                  ? 'saturate-[1.00] contrast-[1.02] brightness-[1.00]'
                  : 'saturate-[0.75] brightness-[0.94] contrast-[0.95]'
              }`}
            />

            {/* Persistent RPG HUD */}
            {hud && isPlayingOrOverlay && (
              <HudOverlay
                hud={hud}
                soundEnabled={save.soundEnabled}
                onToggleSound={() => updateSave({ soundEnabled: !save.soundEnabled })}
                onOpenSettings={() => {
                  if (screen === 'PLAYING') {
                    engineRef.current?.pause();
                    setScreen('PAUSED');
                  }
                  setShowSettings(true);
                  sound.click();
                }}
                onPause={handlePauseToggle}
                onCastPower={(p) => engineRef.current?.triggerPower(p)}
              />
            )}

            {/* Story Mode Dialogue Box (Start of phase, after clearing a phase, and Victory!) */}
            {storyLines && (screen === 'PLAYING' || screen === 'PHASE_CLEAR' || screen === 'VICTORY') && (
              <StoryDialogue
                lines={storyLines}
                characterName={activeAccount.characterName}
                onComplete={() => {
                  setStoryLines(null);
                  if (screen === 'PLAYING') {
                    engineRef.current?.resume();
                  }
                }}
              />
            )}

            {/* Subtle Desktop Key Hint when on-screen controls are hidden */}
            {screen === 'PLAYING' && !save.showTouchControls && !storyLines && (
              <div className="pointer-events-none hidden lg:block absolute bottom-2 right-3 text-[9px] font-rpg text-slate-300/70">
                A/D Mover · Espaço Pulo · J Espada · Shift Escudo · 1–4 Poderes
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Controls & Minimalist XP Bar Dock BELOW the game screen */}
        {save.showTouchControls && (
          <TouchControls
            engineRef={engineRef}
            shieldActive={Boolean(hud?.shieldActive)}
            controlStyle={save.controlStyle}
            buttonScale={save.buttonScale}
            buttonOpacity={save.buttonOpacity}
            swapHands={save.swapHands}
            disabled={screen !== 'PLAYING' || Boolean(storyLines)}
            xp={hud ? hud.xp : save.heroXp}
            xpToNext={hud ? hud.xpToNext : Math.round(50 + save.heroLevel * 1.2)}
            xpBank={hud ? hud.xpBank : save.xpBank}
            level={hud ? hud.level : save.heroLevel}
            onOpenUpgrades={handleOpenUpgrades}
          />
        )}
      </div>

      {/* ── PAUSE MODAL ── */}
      {screen === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]">
          <div className="pixel-panel flex w-full max-w-sm flex-col items-center gap-4 rounded-[6px] p-6 text-center">
            <h2 className="font-pixel text-base text-amber-300">PAUSE</h2>
            <p className="text-xs text-slate-300">
              Fase {activePhaseId}/10: {currentLevel.name}
            </p>
            {hud && (
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-[4px] border border-[#2d3b54] bg-[#0e1522] px-3 py-1.5 text-[11px] font-semibold text-slate-200 tabular-nums w-full">
                <span className="text-rose-300">Vidas: {hud.lives}</span>
                <span className={hud.hasPhaseKey ? 'text-emerald-300' : 'text-amber-300'}>
                  Chave: {hud.hasPhaseKey ? 'OK' : '0/1'}
                </span>
                <span className="text-sky-300">Vilões: {hud.enemiesRemaining}</span>
                <span className="text-yellow-300">{hud.coins}o · {hud.gems}g</span>
                <span className="text-amber-200">{hud.score} pts</span>
              </div>
            )}
            <div className="flex w-full flex-col gap-2.5">
              <WoodenButton variant="gold" size="md" onClick={handlePauseToggle}>
                PLAY
              </WoodenButton>
              <WoodenButton variant="wood" size="md" onClick={handleOpenUpgrades}>
                MELHORIAS ({save.xpBank} XP)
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

      {/* ── PHASE CLEAR MODAL (waits smoothly if clear story dialogue is active!) ── */}
      {screen === 'PHASE_CLEAR' && !storyLines && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]">
          <div className="pixel-panel flex w-full max-w-md flex-col items-center gap-4 rounded-[6px] p-7 text-center">
            <Trophy className="h-10 w-10 text-amber-300" />
            <h2 className="font-pixel text-sm sm:text-base text-emerald-300">
              FASE {activePhaseId} CONCLUÍDA!
            </h2>
            <p className="text-sm text-slate-200">
              {currentLevel.name} foi limpa de todos os vilões. (+50 XP!)
            </p>
            <div className="flex items-center gap-4 font-pixel text-[10px] text-amber-200 tabular-nums border-y border-[#35445e] py-2.5 w-full justify-center">
              <span>PTS: {runStats.score}</span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-300">XP: {save.xpBank}</span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-300">NV.{save.heroLevel}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <WoodenButton variant="gold" size="md" onClick={() => launchPhase(activePhaseId + 1, true)}>
                FASE {activePhaseId + 1} →
              </WoodenButton>
              <WoodenButton variant="wood" size="md" onClick={handleOpenUpgrades}>
                MELHORIAS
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
              <WoodenButton
                variant="gold"
                size="md"
                onClick={() => {
                  sound.unlock();
                  engineRef.current?.respawnKeepProgress();
                  setScreen('PLAYING');
                }}
              >
                RESPAWNAR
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
          accounts={accountsStore.accounts}
          activeAccountId={accountsStore.activeAccountId}
          currentPhaseId={activePhaseId}
          startInCreate={menuStartInCreate}
          onlyCreateAccount={startupLocked}
          onSelectPhase={(id) => {
            if (startupLocked) return;
            launchPhase(id, false);
          }}
          onCreateAccount={handleCreateAccount}
          onSwitchAccount={handleSwitchAccount}
          onDeleteAccount={handleDeleteAccount}
          onRenameCharacter={handleRenameCharacter}
          onUpdateSecurity={handleUpdateSecurity}
          onOpenUpgrades={handleOpenUpgrades}
          onClose={() => {
            setShowPhaseMenu(false);
            setMenuStartInCreate(false);
          }}
          onUnlockAll={() => updateSave({ unlockedPhase: 10 })}
          onResetProgress={() => {
            setAccountsStore((prevStore) => {
              const current = getActiveAccount(prevStore);
              const nextStore = resetAccountProgress(prevStore, current.id);
              persistAccountsStore(nextStore);
              return nextStore;
            });
            sound.click();
          }}
        />
      )}

      {/* ── UPGRADES (XP) MODAL ── */}
      {showUpgrades && (
        <UpgradesModal
          heroLevel={save.heroLevel}
          heroXp={save.heroXp}
          xpBank={save.xpBank}
          upgrades={save.upgrades}
          onBuyUpgrade={handleBuyUpgrade}
          onClose={() => setShowUpgrades(false)}
        />
      )}

      {/* ── SETTINGS / CONTROLS MODAL ── */}
      {showSettings && (
        <ControlsModal
          save={save}
          accountName={activeAccount.name}
          onUpdate={updateSave}
          onSaveNow={handleSaveNow}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* ── ACCOUNT LOCK MODAL (Startup Gate) ── */}
      {startupLocked && hasAccountLock(activeAccount) && !showPhaseMenu && (
        <AccountLockModal
          account={activeAccount}
          mode="startup"
          otherAccounts={accountsStore.accounts.filter((a) => a.id !== activeAccount.id)}
          onUnlock={() => setStartupLocked(false)}
          onSelectOtherAccount={(targetId) => {
            const target = accountsStore.accounts.find((a) => a.id === targetId);
            if (!target) return;
            if (hasAccountLock(target)) {
              setPendingSwitchId(targetId);
            } else {
              performSwitchAccount(targetId);
            }
          }}
          onCreateNewAccount={() => {
            setMenuStartInCreate(true);
            setShowPhaseMenu(true);
          }}
        />
      )}

      {/* ── ACCOUNT LOCK MODAL (Switching to another protected account) ── */}
      {pendingSwitchId && (() => {
        const target = accountsStore.accounts.find((a) => a.id === pendingSwitchId);
        if (!target) return null;
        return (
          <AccountLockModal
            account={target}
            mode="switch"
            onUnlock={() => performSwitchAccount(target.id)}
            onCancel={() => setPendingSwitchId(null)}
          />
        );
      })()}
    </div>
  );
}
