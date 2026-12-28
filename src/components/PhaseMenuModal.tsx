import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Fingerprint,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  UserCheck,
  UserPen,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { LEVELS } from '../game/levels';
import {
  AccountProfile,
  AccountSecurity,
  DEFAULT_CHARACTER_NAME,
  hasAccountLock,
  hasBiometricEnabled,
} from '../game/accounts';
import { hashPin, isBiometricSupported, isValidPin, registerBiometric } from '../game/security';
import { SaveData } from '../game/types';
import { sound } from '../game/audio';
import { WoodenButton } from './WoodenButton';
import { AccountLockModal } from './AccountLockModal';

interface PhaseMenuModalProps {
  save: SaveData;
  accounts: AccountProfile[];
  activeAccountId: string;
  currentPhaseId?: number;
  startInCreate?: boolean;
  onlyCreateAccount?: boolean;
  onSelectPhase: (phaseId: number) => void;
  onCreateAccount: (
    name: string,
    options?: { characterName?: string; security?: AccountSecurity }
  ) => void;
  onSwitchAccount: (accountId: string) => void;
  onDeleteAccount: (accountId: string) => void;
  onRenameCharacter: (accountId: string, characterName: string) => void;
  onUpdateSecurity: (accountId: string, security: AccountSecurity | undefined) => void;
  onOpenUpgrades: () => void;
  onClose: () => void;
  onUnlockAll: () => void;
  onResetProgress: () => void;
}

type SecurityFlow =
  | { type: 'none' }
  | { type: 'set_pin' }
  | { type: 'verify_then_change_pin' }
  | { type: 'verify_then_remove_pin' };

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

function sanitizeDigits(val: string): string {
  return val.replace(/\D/g, '').slice(0, 4);
}

export function PhaseMenuModal({
  save,
  accounts,
  activeAccountId,
  startInCreate = false,
  onlyCreateAccount = false,
  onSelectPhase,
  onCreateAccount,
  onSwitchAccount,
  onDeleteAccount,
  onRenameCharacter,
  onUpdateSecurity,
  onOpenUpgrades,
  onClose,
  onUnlockAll,
  onResetProgress,
}: PhaseMenuModalProps) {
  const activeAccount = accounts.find((a) => a.id === activeAccountId) || accounts[0];
  const isLocked = hasAccountLock(activeAccount);
  const bioEnabled = hasBiometricEnabled(activeAccount);

  // Create account form state
  const [creating, setCreating] = useState(startInCreate);
  const [newName, setNewName] = useState('');
  const [newCharName, setNewCharName] = useState('');
  const [newUsePin, setNewUsePin] = useState(true);
  const [newPin, setNewPin] = useState('');
  const [newPinConfirm, setNewPinConfirm] = useState('');
  const [createError, setCreateError] = useState('');
  const [creatingBusy, setCreatingBusy] = useState(false);

  // Active character rename state
  const [charDraft, setCharDraft] = useState(activeAccount.characterName || DEFAULT_CHARACTER_NAME);
  const [charSaved, setCharSaved] = useState(false);
  const charTimerRef = useRef<number | null>(null);

  // Active account security editing state
  const [secFlow, setSecFlow] = useState<SecurityFlow>({ type: 'none' });
  const [editPin, setEditPin] = useState('');
  const [editPinConfirm, setEditPinConfirm] = useState('');
  const [secError, setSecError] = useState('');
  const [secMessage, setSecMessage] = useState('');
  const [secBusy, setSecBusy] = useState(false);
  const [bioSupported, setBioSupported] = useState<boolean | null>(null);

  // Account deletion confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setCharDraft(activeAccount.characterName || DEFAULT_CHARACTER_NAME);
    setCharSaved(false);
    setSecFlow({ type: 'none' });
    setSecError('');
    setSecMessage('');
    setEditPin('');
    setEditPinConfirm('');
  }, [activeAccount.id, activeAccount.characterName]);

  useEffect(() => {
    let mounted = true;
    isBiometricSupported().then((ok) => {
      if (mounted) setBioSupported(ok);
    });
    return () => {
      mounted = false;
      if (charTimerRef.current !== null) window.clearTimeout(charTimerRef.current);
    };
  }, []);

  const handleSubmitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingBusy) return;
    setCreateError('');

    let security: AccountSecurity | undefined;
    if (newUsePin) {
      if (!isValidPin(newPin)) {
        setCreateError('A senha precisa ter exatamente 4 números.');
        return;
      }
      if (newPin !== newPinConfirm) {
        setCreateError('As duas senhas não conferem.');
        return;
      }
      setCreatingBusy(true);
      try {
        const hashed = await hashPin(newPin);
        security = { pinHash: hashed.hash, pinSalt: hashed.salt, pinAlgo: hashed.algo };
      } catch {
        setCreateError('Não foi possível criar a senha. Tente novamente.');
        setCreatingBusy(false);
        return;
      }
      setCreatingBusy(false);
    }

    const cleanedAcc = newName.trim() || `Jogador ${accounts.length + 1}`;
    const cleanedChar = newCharName.trim() || DEFAULT_CHARACTER_NAME;
    onCreateAccount(cleanedAcc, { characterName: cleanedChar, security });
    setNewName('');
    setNewCharName('');
    setNewPin('');
    setNewPinConfirm('');
    setCreateError('');
    setCreating(false);
  };

  const handleSaveCharName = (e: React.FormEvent) => {
    e.preventDefault();
    sound.click();
    const cleaned = charDraft.trim().slice(0, 20) || DEFAULT_CHARACTER_NAME;
    setCharDraft(cleaned);
    onRenameCharacter(activeAccount.id, cleaned);
    setCharSaved(true);
    if (charTimerRef.current !== null) window.clearTimeout(charTimerRef.current);
    charTimerRef.current = window.setTimeout(() => setCharSaved(false), 2000);
  };

  const handleSaveNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (secBusy) return;
    setSecError('');
    setSecMessage('');

    if (!isValidPin(editPin)) {
      setSecError('Digite exatamente 4 números para a senha.');
      return;
    }
    if (editPin !== editPinConfirm) {
      setSecError('A confirmação não bate com a senha.');
      return;
    }

    setSecBusy(true);
    try {
      const hashed = await hashPin(editPin);
      const nextSecurity: AccountSecurity = {
        ...activeAccount.security,
        pinHash: hashed.hash,
        pinSalt: hashed.salt,
        pinAlgo: hashed.algo,
      };
      onUpdateSecurity(activeAccount.id, nextSecurity);
      sound.gem();
      setSecFlow({ type: 'none' });
      setEditPin('');
      setEditPinConfirm('');
      setSecMessage('Senha de 4 dígitos salva!');
    } catch {
      setSecError('Erro ao salvar senha.');
    } finally {
      setSecBusy(false);
    }
  };

  const handleToggleBiometric = async () => {
    if (secBusy) return;
    setSecError('');
    setSecMessage('');

    if (bioEnabled) {
      sound.click();
      const next: AccountSecurity = { ...activeAccount.security };
      delete next.biometricCredentialId;
      onUpdateSecurity(activeAccount.id, next.pinHash ? next : undefined);
      setSecMessage('Digital removida desta conta.');
      return;
    }

    if (!isLocked) {
      setSecError('Crie primeiro uma senha de 4 dígitos como alternativa à digital.');
      return;
    }

    setSecBusy(true);
    try {
      const res = await registerBiometric(activeAccount.id, activeAccount.name);
      if (res.ok && res.credentialId) {
        onUpdateSecurity(activeAccount.id, {
          ...activeAccount.security,
          biometricCredentialId: res.credentialId,
        });
        sound.gem();
        setSecMessage('Digital ativada! Agora você pode entrar com ela.');
      } else {
        setSecError(res.error || 'Digital não disponível neste aparelho.');
      }
    } finally {
      setSecBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]">
      <div className="pixel-panel relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[6px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#35445e] bg-[#0c111d] px-5 py-3">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-amber-300">
              {onlyCreateAccount ? 'CRIAR NOVA CONTA' : 'MUNDO 1: AS CAVERNAS PERDIDAS'}
            </h2>
            {!onlyCreateAccount && (
              <p className="mt-1 text-xs text-slate-300">
                Conta: <span className="font-semibold text-sky-300">{activeAccount?.name}</span> · Herói:{' '}
                <span className="font-semibold text-rose-300">{activeAccount?.characterName}</span> · Nv.{' '}
                <span className="text-amber-200 tabular-nums">{save.heroLevel}</span> · XP:{' '}
                <span className="text-emerald-300 tabular-nums">{save.xpBank}</span> · Fases:{' '}
                <span className="text-sky-300 tabular-nums">{save.completedPhases.length}/10</span>
              </p>
            )}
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

        {/* Scrollable body: Accounts panel + Character & Security + 10-phase grid */}
        <div className="flex flex-col gap-4 overflow-y-auto p-4 sm:p-5">
          {/* Accounts / Profiles Manager */}
          <div className="flex flex-col gap-2.5 rounded-[6px] border border-[#2d3b54] bg-[#0e1522] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-pixel text-[9px] text-amber-200">
                <Users className="h-3.5 w-3.5 text-sky-300" />
                CONTAS / PERFIS
              </span>
              {!creating && (
                <button
                  type="button"
                  onClick={() => {
                    setCreating(true);
                    setConfirmDeleteId(null);
                    setCreateError('');
                  }}
                  className="flex cursor-pointer items-center gap-1 rounded-[4px] border border-emerald-400/75 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/70"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Nova Conta
                </button>
              )}
            </div>

            {creating && (
              <form
                onSubmit={handleSubmitNew}
                className="flex flex-col gap-2.5 rounded-[5px] border border-[#35445e] bg-[#121a2b] p-3"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-300">
                    Nome da conta
                    <input
                      type="text"
                      maxLength={20}
                      autoFocus
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder={`Ex: Jogador ${accounts.length + 1}`}
                      className="rounded-[4px] border-2 border-[#4a5978] bg-[#0c1220] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-300">
                    Nome do personagem
                    <input
                      type="text"
                      maxLength={20}
                      value={newCharName}
                      onChange={(e) => setNewCharName(e.target.value)}
                      placeholder="Ex: Viajante"
                      className="rounded-[4px] border-2 border-[#4a5978] bg-[#0c1220] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-amber-200">
                  <input
                    type="checkbox"
                    checked={newUsePin}
                    onChange={(e) => {
                      setNewUsePin(e.target.checked);
                      setCreateError('');
                    }}
                    className="h-3.5 w-3.5 accent-amber-400"
                  />
                  <Lock className="h-3 w-3" />
                  Proteger conta com senha de 4 dígitos
                </label>

                {newUsePin && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-300">
                      Senha (4 números)
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={newPin}
                        onChange={(e) => setNewPin(sanitizeDigits(e.target.value))}
                        placeholder="••••"
                        className="rounded-[4px] border-2 border-[#4a5978] bg-[#0c1220] px-2.5 py-1.5 text-center font-pixel text-xs tracking-[0.35em] text-amber-200 placeholder:text-slate-600 focus:border-amber-300 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-300">
                      Confirmar senha
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={newPinConfirm}
                        onChange={(e) => setNewPinConfirm(sanitizeDigits(e.target.value))}
                        placeholder="••••"
                        className="rounded-[4px] border-2 border-[#4a5978] bg-[#0c1220] px-2.5 py-1.5 text-center font-pixel text-xs tracking-[0.35em] text-amber-200 placeholder:text-slate-600 focus:border-amber-300 focus:outline-none"
                      />
                    </label>
                  </div>
                )}

                {createError && (
                  <p className="text-[11px] font-semibold text-rose-300">{createError}</p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCreating(false);
                      setNewName('');
                      setNewCharName('');
                      setNewPin('');
                      setNewPinConfirm('');
                      setCreateError('');
                    }}
                    className="cursor-pointer rounded-[4px] border border-[#4a5978] bg-[#1a2438] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-[#24324d]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={creatingBusy}
                    className="flex cursor-pointer items-center gap-1 rounded-[4px] border border-emerald-400 bg-emerald-800/80 px-3 py-1.5 text-xs font-bold text-emerald-50 hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {creatingBusy ? 'Criando...' : 'Criar conta'}
                  </button>
                </div>
              </form>
            )}

            {!onlyCreateAccount && (
              <div className="flex flex-wrap gap-2">
              {accounts.map((acc) => {
                const isActive = acc.id === activeAccountId;
                const isConfirming = confirmDeleteId === acc.id;
                const accLocked = hasAccountLock(acc);
                const accBio = hasBiometricEnabled(acc);
                return (
                  <div
                    key={acc.id}
                    className={`flex items-center gap-2 rounded-[5px] border-2 px-2.5 py-1.5 transition-colors ${
                      isActive
                        ? 'border-sky-300 bg-sky-950/55 text-sky-50'
                        : 'border-[#35445e] bg-[#131b2b] text-slate-200 hover:border-[#5a6c8f]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        if (!isActive) onSwitchAccount(acc.id);
                      }}
                      className="flex cursor-pointer items-center gap-2 text-left"
                      title={isActive ? 'Conta ativa' : `Continuar com ${acc.name}`}
                    >
                      {isActive && <UserCheck className="h-3.5 w-3.5 shrink-0 text-sky-300" />}
                      <div className="flex flex-col leading-tight">
                        <span className="flex items-center gap-1 text-xs font-bold">
                          {acc.name}
                          {accLocked && <Lock className="h-2.5 w-2.5 text-amber-300" aria-label="Protegida por senha" />}
                          {accBio && <Fingerprint className="h-2.5 w-2.5 text-cyan-300" aria-label="Digital ativa" />}
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {acc.characterName} · Fase {acc.save.unlockedPhase}/10
                        </span>
                      </div>
                    </button>

                    {accounts.length > 1 && (
                      isConfirming ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDeleteAccount(acc.id);
                          }}
                          className="cursor-pointer rounded-[3px] border border-rose-400 bg-rose-900/80 px-1.5 py-0.5 text-[9px] font-bold text-rose-100 hover:bg-rose-800"
                        >
                          Excluir?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(acc.id)}
                          aria-label={`Excluir conta ${acc.name}`}
                          title="Excluir conta"
                          className="cursor-pointer rounded-[3px] p-1 text-slate-400 hover:bg-[#2a1c24] hover:text-rose-300"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )
                    )}
                  </div>
                );
              })}
              </div>
            )}
          </div>

          {!onlyCreateAccount && (
          <>
          {/* Active Account Character Name & PIN / Fingerprint Security */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* Character Name Editor */}
            <form
              onSubmit={handleSaveCharName}
              className="flex flex-col gap-2 rounded-[6px] border border-[#2d3b54] bg-[#0e1522] p-3"
            >
              <span className="flex items-center gap-1.5 font-pixel text-[8.5px] text-rose-300">
                <UserPen className="h-3.5 w-3.5" />
                NOME DO PERSONAGEM
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={charDraft}
                  onChange={(e) => {
                    setCharDraft(e.target.value);
                    setCharSaved(false);
                  }}
                  placeholder="Ex: Viajante"
                  className="min-w-0 flex-1 rounded-[4px] border-2 border-[#4a5978] bg-[#131b2b] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-rose-300 focus:outline-none"
                />
                <button
                  type="submit"
                  className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-[4px] border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    charSaved
                      ? 'border-emerald-300 bg-emerald-800/75 text-emerald-50'
                      : 'border-rose-400/80 bg-rose-950/60 text-rose-100 hover:bg-rose-900/70'
                  }`}
                >
                  {charSaved ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Salvo!
                    </>
                  ) : (
                    'Salvar'
                  )}
                </button>
              </div>
              <p className="text-[10px] text-slate-400">
                Aparece na conta "{activeAccount.name}", na tela inicial e nas falas da história.
              </p>
            </form>

            {/* Security (4-digit PIN + Biometrics) */}
            <div className="flex flex-col gap-2 rounded-[6px] border border-[#2d3b54] bg-[#0e1522] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-pixel text-[8.5px] text-amber-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  SENHA E DIGITAL
                </span>
                <span
                  className={`rounded-[3px] border px-1.5 py-0.5 text-[9px] font-bold ${
                    isLocked
                      ? 'border-emerald-400/70 bg-emerald-950/60 text-emerald-200'
                      : 'border-slate-500/70 bg-slate-900/60 text-slate-300'
                  }`}
                >
                  {isLocked ? (bioEnabled ? 'PIN + Digital' : 'PIN ativo') : 'Sem senha'}
                </span>
              </div>

              {secFlow.type === 'set_pin' ? (
                <form onSubmit={handleSaveNewPin} className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      autoFocus
                      value={editPin}
                      onChange={(e) => setEditPin(sanitizeDigits(e.target.value))}
                      placeholder="4 dígitos"
                      aria-label="Nova senha de 4 dígitos"
                      className="rounded-[4px] border-2 border-[#4a5978] bg-[#131b2b] px-2 py-1 text-center font-pixel text-[11px] tracking-[0.25em] text-amber-200 placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={editPinConfirm}
                      onChange={(e) => setEditPinConfirm(sanitizeDigits(e.target.value))}
                      placeholder="Confirmar"
                      aria-label="Confirmar nova senha"
                      className="rounded-[4px] border-2 border-[#4a5978] bg-[#131b2b] px-2 py-1 text-center font-pixel text-[11px] tracking-[0.25em] text-amber-200 placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSecFlow({ type: 'none' });
                        setEditPin('');
                        setEditPinConfirm('');
                        setSecError('');
                      }}
                      className="cursor-pointer rounded-[4px] border border-[#4a5978] bg-[#1a2438] px-2 py-1 text-[10px] text-slate-300 hover:bg-[#24324d]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={secBusy}
                      className="cursor-pointer rounded-[4px] border border-amber-300 bg-amber-900/70 px-2.5 py-1 text-[10px] font-bold text-amber-50 hover:bg-amber-800 disabled:opacity-50"
                    >
                      {secBusy ? 'Salvando...' : 'Salvar PIN'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={secBusy}
                    onClick={() => {
                      sound.click();
                      setSecError('');
                      setSecMessage('');
                      setEditPin('');
                      setEditPinConfirm('');
                      setSecFlow(isLocked ? { type: 'verify_then_change_pin' } : { type: 'set_pin' });
                    }}
                    className="flex cursor-pointer items-center gap-1 rounded-[4px] border border-amber-400/75 bg-amber-950/55 px-2.5 py-1 text-[11px] font-bold text-amber-100 hover:bg-amber-900/65"
                  >
                    <KeyRound className="h-3 w-3" />
                    {isLocked ? 'Trocar PIN' : 'Criar PIN (4 dígitos)'}
                  </button>

                  {isLocked && (
                    <button
                      type="button"
                      disabled={secBusy}
                      onClick={() => {
                        sound.click();
                        setSecError('');
                        setSecMessage('');
                        setSecFlow({ type: 'verify_then_remove_pin' });
                      }}
                      className="cursor-pointer rounded-[4px] border border-[#4a5978] bg-[#1a2438] px-2 py-1 text-[11px] text-rose-300 hover:bg-[#2d1b22]"
                    >
                      Remover
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={secBusy}
                    onClick={handleToggleBiometric}
                    className={`flex cursor-pointer items-center gap-1 rounded-[4px] border px-2.5 py-1 text-[11px] font-bold transition-colors disabled:opacity-50 ${
                      bioEnabled
                        ? 'border-cyan-300 bg-cyan-900/65 text-cyan-50 hover:bg-cyan-800/70'
                        : 'border-cyan-400/65 bg-cyan-950/45 text-cyan-200 hover:bg-cyan-900/60'
                    }`}
                  >
                    <Fingerprint className="h-3 w-3" />
                    {bioEnabled ? 'Desativar digital' : 'Ativar digital'}
                  </button>
                </div>
              )}

              {secError && <p className="text-[10px] font-semibold text-rose-300">{secError}</p>}
              {secMessage && <p className="text-[10px] font-semibold text-emerald-300">{secMessage}</p>}
              {!secError && !secMessage && (
                <p className="text-[10px] text-slate-400">
                  {bioSupported === false
                    ? 'Digital não disponível neste aparelho/janela. A senha de 4 dígitos funciona normalmente.'
                    : 'A conta só abre com o código de 4 dígitos ou a digital do celular.'}
                </p>
              )}
            </div>
          </div>

          {/* Grid of 10 phases */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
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
                    <span>{lvl.id === 10 ? 'Chefe · 100 HP' : `${lvl.enemies.length} vilões`}</span>
                    {best > 0 && <span className="text-amber-200">{best}</span>}
                  </div>
                </button>
              );
            })}
          </div>
          </>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#35445e] bg-[#0c111d] px-5 py-3">
          {!onlyCreateAccount ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenUpgrades}
                className="flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-amber-400/80 bg-amber-950/60 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-900/70"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Melhorias ({save.xpBank} XP)
              </button>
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
                Zerar esta conta
              </button>
            </div>
          ) : (
            <span className="text-[11px] text-slate-400">
              A conta bloqueada continuará protegida por senha.
            </span>
          )}
          <WoodenButton variant="wood" size="sm" onClick={onClose}>
            VOLTAR
          </WoodenButton>
        </div>
      </div>

      {/* Inline PIN/Biometric verification gate when changing or removing PIN */}
      {(secFlow.type === 'verify_then_change_pin' || secFlow.type === 'verify_then_remove_pin') && (
        <AccountLockModal
          account={activeAccount}
          mode="verify"
          titleOverride={secFlow.type === 'verify_then_change_pin' ? 'CONFIRMAR PIN ATUAL' : 'REMOVER PROTEÇÃO'}
          subtitleOverride={
            secFlow.type === 'verify_then_change_pin'
              ? 'Confirme a senha atual (ou digital) para cadastrar uma nova.'
              : 'Confirme a senha atual (ou digital) para remover o bloqueio.'
          }
          onUnlock={() => {
            if (secFlow.type === 'verify_then_change_pin') {
              setSecFlow({ type: 'set_pin' });
            } else {
              onUpdateSecurity(activeAccount.id, undefined);
              setSecFlow({ type: 'none' });
              setSecMessage('Senha e digital removidas desta conta.');
            }
          }}
          onCancel={() => setSecFlow({ type: 'none' })}
        />
      )}
    </div>
  );
}
