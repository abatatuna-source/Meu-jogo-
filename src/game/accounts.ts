import { HeroUpgrades, MAX_HERO_LEVEL, MAX_STAT_LEVEL, SaveData } from './types';
import { PinHashAlgo } from './security';

export const ACCOUNTS_STORAGE_KEY = 'as_cavernas_perdidas_accounts_v1';
export const LEGACY_SAVE_KEY = 'as_cavernas_perdidas_save_v2';
export const DEFAULT_CHARACTER_NAME = 'Viajante';

export const DEFAULT_UPGRADES: HeroUpgrades = {
  hp: 0,
  mp: 0,
  speed: 0,
  shield: 0,
  cooldown: 0,
};

export interface AccountSecurity {
  pinHash?: string;
  pinSalt?: string;
  pinAlgo?: PinHashAlgo;
  biometricCredentialId?: string;
}

export interface AccountProfile {
  id: string;
  name: string;
  characterName: string;
  security?: AccountSecurity;
  createdAt: number;
  lastPlayedAt: number;
  save: SaveData;
}

export interface AccountsStore {
  activeAccountId: string;
  accounts: AccountProfile[];
}

export const DEFAULT_SAVE: SaveData = {
  unlockedPhase: 1,
  completedPhases: [],
  bestScore: 0,
  totalGems: 0,
  heroLevel: 1,
  heroXp: 0,
  xpBank: 0,
  upgrades: { ...DEFAULT_UPGRADES },
  difficulty: 'normal',
  soundEnabled: true,
  musicEnabled: true,
  musicVolume: 72,
  sfxVolume: 80,
  showTouchControls: true,
  controlStyle: 'joystick',
  buttonScale: 80,
  buttonOpacity: 60,
  swapHands: false,
  showStory: true,
  fancyEffects: true,
  graphicsQuality: 'bonito',
  autoSave: true,
  phaseBestScores: {},
};

function clampStat(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val)
    ? Math.max(0, Math.min(MAX_STAT_LEVEL, Math.floor(val)))
    : 0;
}

export function normalizeSave(parsed?: Partial<SaveData> | null): SaveData {
  if (!parsed || typeof parsed !== 'object') {
    return {
      ...DEFAULT_SAVE,
      upgrades: { ...DEFAULT_UPGRADES },
      completedPhases: [],
      phaseBestScores: {},
    };
  }
  const rawUp = parsed.upgrades;
  return {
    ...DEFAULT_SAVE,
    ...parsed,
    unlockedPhase:
      typeof parsed.unlockedPhase === 'number'
        ? Math.max(1, Math.min(10, Math.floor(parsed.unlockedPhase)))
        : DEFAULT_SAVE.unlockedPhase,
    bestScore: typeof parsed.bestScore === 'number' ? Math.max(0, parsed.bestScore) : 0,
    totalGems: typeof parsed.totalGems === 'number' ? Math.max(0, parsed.totalGems) : 0,
    heroLevel:
      typeof parsed.heroLevel === 'number'
        ? Math.max(1, Math.min(MAX_HERO_LEVEL, Math.floor(parsed.heroLevel)))
        : 1,
    heroXp: typeof parsed.heroXp === 'number' && Number.isFinite(parsed.heroXp) ? Math.max(0, Math.floor(parsed.heroXp)) : 0,
    xpBank: typeof parsed.xpBank === 'number' && Number.isFinite(parsed.xpBank) ? Math.max(0, Math.floor(parsed.xpBank)) : 0,
    upgrades: {
      hp: clampStat(rawUp?.hp),
      mp: clampStat(rawUp?.mp),
      speed: clampStat(rawUp?.speed),
      shield: clampStat(rawUp?.shield),
      cooldown: clampStat(rawUp?.cooldown),
    },
    musicVolume:
      typeof parsed.musicVolume === 'number'
        ? Math.max(0, Math.min(100, parsed.musicVolume))
        : DEFAULT_SAVE.musicVolume,
    sfxVolume:
      typeof parsed.sfxVolume === 'number'
        ? Math.max(0, Math.min(100, parsed.sfxVolume))
        : DEFAULT_SAVE.sfxVolume,
    controlStyle: parsed.controlStyle === 'arrows' ? 'arrows' : 'joystick',
    buttonScale:
      typeof parsed.buttonScale === 'number'
        ? Math.max(50, Math.min(130, parsed.buttonScale))
        : DEFAULT_SAVE.buttonScale,
    buttonOpacity:
      typeof parsed.buttonOpacity === 'number'
        ? Math.max(20, Math.min(100, parsed.buttonOpacity))
        : DEFAULT_SAVE.buttonOpacity,
    swapHands: typeof parsed.swapHands === 'boolean' ? parsed.swapHands : DEFAULT_SAVE.swapHands,
    showStory: typeof parsed.showStory === 'boolean' ? parsed.showStory : DEFAULT_SAVE.showStory,
    fancyEffects:
      typeof parsed.fancyEffects === 'boolean' ? parsed.fancyEffects : DEFAULT_SAVE.fancyEffects,
    graphicsQuality:
      parsed.graphicsQuality === 'basico' ||
      parsed.graphicsQuality === 'bonito' ||
      parsed.graphicsQuality === 'vibrante'
        ? parsed.graphicsQuality
        : parsed.fancyEffects === false
        ? 'basico'
        : 'bonito',
    autoSave: typeof parsed.autoSave === 'boolean' ? parsed.autoSave : DEFAULT_SAVE.autoSave,
    completedPhases: Array.isArray(parsed.completedPhases) ? [...parsed.completedPhases] : [],
    phaseBestScores: parsed.phaseBestScores && typeof parsed.phaseBestScores === 'object'
      ? { ...parsed.phaseBestScores }
      : {},
  };
}

function makeAccountId(): string {
  return `acc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().slice(0, 20);
  return cleaned || fallback;
}

function normalizeSecurity(raw?: Partial<AccountSecurity> | null): AccountSecurity | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const pinHash = typeof raw.pinHash === 'string' && raw.pinHash.length >= 8 ? raw.pinHash : undefined;
  const pinSalt = typeof raw.pinSalt === 'string' && raw.pinSalt.length >= 8 ? raw.pinSalt : undefined;
  const pinAlgo = raw.pinAlgo === 'fnv' ? 'fnv' : raw.pinAlgo === 'pbkdf2' ? 'pbkdf2' : undefined;
  const biometricCredentialId =
    typeof raw.biometricCredentialId === 'string' && raw.biometricCredentialId.length >= 8
      ? raw.biometricCredentialId
      : undefined;

  if (!pinHash && !biometricCredentialId) return undefined;
  return {
    ...(pinHash && pinSalt ? { pinHash, pinSalt, pinAlgo: pinAlgo || 'pbkdf2' } : {}),
    ...(biometricCredentialId ? { biometricCredentialId } : {}),
  };
}

export function hasAccountLock(account?: AccountProfile | null): boolean {
  return Boolean(account?.security?.pinHash && account?.security?.pinSalt);
}

export function hasBiometricEnabled(account?: AccountProfile | null): boolean {
  return Boolean(account?.security?.biometricCredentialId);
}

function makeDefaultAccount(
  name: string,
  save: SaveData,
  options?: { characterName?: string; security?: AccountSecurity }
): AccountProfile {
  const now = Date.now();
  return {
    id: makeAccountId(),
    name: sanitizeName(name, 'Jogador'),
    characterName: sanitizeName(options?.characterName, DEFAULT_CHARACTER_NAME),
    security: normalizeSecurity(options?.security),
    createdAt: now,
    lastPlayedAt: now,
    save: normalizeSave(save),
  };
}

export function loadAccountsStore(): AccountsStore {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AccountsStore>;
      if (Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
        const accounts: AccountProfile[] = parsed.accounts
          .filter((a) => a && typeof a.id === 'string' && typeof a.name === 'string')
          .map((a) => ({
            id: a.id,
            name: sanitizeName(a.name, 'Jogador'),
            characterName: sanitizeName(a.characterName, DEFAULT_CHARACTER_NAME),
            security: normalizeSecurity(a.security),
            createdAt: typeof a.createdAt === 'number' ? a.createdAt : Date.now(),
            lastPlayedAt: typeof a.lastPlayedAt === 'number' ? a.lastPlayedAt : Date.now(),
            save: normalizeSave(a.save),
          }));

        if (accounts.length > 0) {
          const activeId =
            parsed.activeAccountId && accounts.some((a) => a.id === parsed.activeAccountId)
              ? parsed.activeAccountId
              : accounts[0].id;
          return { activeAccountId: activeId, accounts };
        }
      }
    }

    // Migrate legacy single-save progress into "Jogador 1"
    const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
    const legacySave = legacyRaw ? normalizeSave(JSON.parse(legacyRaw) as Partial<SaveData>) : DEFAULT_SAVE;
    const initial = makeDefaultAccount('Jogador 1', legacySave);
    const store: AccountsStore = {
      activeAccountId: initial.id,
      accounts: [initial],
    };
    persistAccountsStore(store);
    return store;
  } catch {
    const fallback = makeDefaultAccount('Jogador 1', DEFAULT_SAVE);
    return { activeAccountId: fallback.id, accounts: [fallback] };
  }
}

export function persistAccountsStore(store: AccountsStore): boolean {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function getActiveAccount(store: AccountsStore): AccountProfile {
  return store.accounts.find((a) => a.id === store.activeAccountId) || store.accounts[0];
}

export function createAccount(
  store: AccountsStore,
  rawName: string,
  options?: { characterName?: string; security?: AccountSecurity }
): AccountsStore {
  const cleanName = sanitizeName(rawName, `Jogador ${store.accounts.length + 1}`);
  const currentSave = getActiveAccount(store).save;
  // Start with completely fresh progress, preserving audio/control preferences
  const freshSave: SaveData = {
    ...DEFAULT_SAVE,
    difficulty: currentSave.difficulty,
    soundEnabled: currentSave.soundEnabled,
    musicEnabled: currentSave.musicEnabled,
    musicVolume: currentSave.musicVolume,
    sfxVolume: currentSave.sfxVolume,
    showTouchControls: currentSave.showTouchControls,
    controlStyle: currentSave.controlStyle,
    buttonScale: currentSave.buttonScale,
    buttonOpacity: currentSave.buttonOpacity,
    swapHands: currentSave.swapHands,
    showStory: currentSave.showStory,
    fancyEffects: currentSave.fancyEffects,
    graphicsQuality: currentSave.graphicsQuality,
    autoSave: currentSave.autoSave,
    upgrades: { ...DEFAULT_UPGRADES },
    completedPhases: [],
    phaseBestScores: {},
  };
  const newProfile = makeDefaultAccount(cleanName, freshSave, options);
  return {
    activeAccountId: newProfile.id,
    accounts: [...store.accounts, newProfile],
  };
}

export function updateAccountCharacterName(
  store: AccountsStore,
  accountId: string,
  rawCharacterName: string
): AccountsStore {
  const cleanCharName = sanitizeName(rawCharacterName, DEFAULT_CHARACTER_NAME);
  return {
    ...store,
    accounts: store.accounts.map((a) =>
      a.id === accountId ? { ...a, characterName: cleanCharName } : a
    ),
  };
}

export function updateAccountSecurity(
  store: AccountsStore,
  accountId: string,
  security: AccountSecurity | undefined
): AccountsStore {
  const normalized = normalizeSecurity(security);
  return {
    ...store,
    accounts: store.accounts.map((a) =>
      a.id === accountId ? { ...a, security: normalized } : a
    ),
  };
}

export function switchAccount(store: AccountsStore, accountId: string): AccountsStore {
  if (!store.accounts.some((a) => a.id === accountId)) return store;
  const now = Date.now();
  return {
    activeAccountId: accountId,
    accounts: store.accounts.map((a) => (a.id === accountId ? { ...a, lastPlayedAt: now } : a)),
  };
}

export function deleteAccount(store: AccountsStore, accountId: string): AccountsStore {
  if (store.accounts.length <= 1) return store;
  const remaining = store.accounts.filter((a) => a.id !== accountId);
  if (remaining.length === 0) return store;
  const activeAccountId =
    store.activeAccountId === accountId ? remaining[0].id : store.activeAccountId;
  return {
    activeAccountId,
    accounts: remaining,
  };
}

export function updateAccountSave(
  store: AccountsStore,
  accountId: string,
  nextSave: SaveData
): AccountsStore {
  const now = Date.now();
  return {
    ...store,
    accounts: store.accounts.map((a) =>
      a.id === accountId ? { ...a, save: nextSave, lastPlayedAt: now } : a
    ),
  };
}

export function resetAccountProgress(store: AccountsStore, accountId: string): AccountsStore {
  const now = Date.now();
  return {
    ...store,
    accounts: store.accounts.map((a) => {
      if (a.id !== accountId) return a;
      const keep = a.save;
      return {
        ...a,
        lastPlayedAt: now,
        save: {
          ...DEFAULT_SAVE,
          soundEnabled: keep.soundEnabled,
          musicEnabled: keep.musicEnabled,
          musicVolume: keep.musicVolume,
          sfxVolume: keep.sfxVolume,
          showTouchControls: keep.showTouchControls,
          controlStyle: keep.controlStyle,
          buttonScale: keep.buttonScale,
          buttonOpacity: keep.buttonOpacity,
          swapHands: keep.swapHands,
          showStory: keep.showStory,
          fancyEffects: keep.fancyEffects,
          graphicsQuality: keep.graphicsQuality,
          autoSave: keep.autoSave,
          upgrades: { ...DEFAULT_UPGRADES },
          completedPhases: [],
          phaseBestScores: {},
        },
      };
    }),
  };
}
