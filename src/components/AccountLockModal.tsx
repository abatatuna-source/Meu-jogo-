import { useEffect, useState } from 'react';
import { Delete, Fingerprint, Lock, UserPlus, Users, X } from 'lucide-react';
import { AccountProfile, hasAccountLock, hasBiometricEnabled } from '../game/accounts';
import { isBiometricSupported, verifyBiometric, verifyPin } from '../game/security';
import { sound } from '../game/audio';

interface AccountLockModalProps {
  account: AccountProfile;
  mode: 'startup' | 'switch' | 'verify';
  otherAccounts?: AccountProfile[];
  titleOverride?: string;
  subtitleOverride?: string;
  onUnlock: () => void;
  onCancel?: () => void;
  onSelectOtherAccount?: (accountId: string) => void;
  onCreateNewAccount?: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'] as const;

export function AccountLockModal({
  account,
  mode,
  otherAccounts = [],
  titleOverride,
  subtitleOverride,
  onUnlock,
  onCancel,
  onSelectOtherAccount,
  onCreateNewAccount,
}: AccountLockModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [showAccountsList, setShowAccountsList] = useState(false);
  const [tick, setTick] = useState(0);

  const bioEnabled = hasBiometricEnabled(account);
  const cooldownSeconds = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));

  useEffect(() => {
    setPin('');
    setError('');
    setFailCount(0);
    setCooldownUntil(0);
    setShowAccountsList(false);
  }, [account.id]);

  useEffect(() => {
    let mounted = true;
    if (bioEnabled) {
      isBiometricSupported().then((ok) => {
        if (mounted) setBioAvailable(ok);
      });
    } else {
      setBioAvailable(false);
    }
    return () => {
      mounted = false;
    };
  }, [bioEnabled]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const id = window.setTimeout(() => setTick((t) => t + 1), 250);
    return () => window.clearTimeout(id);
  }, [cooldownSeconds, tick]);

  const tryVerifyPin = async (candidate: string) => {
    if (checking || candidate.length !== 4) return;
    if (Date.now() < cooldownUntil) return;

    const sec = account.security;
    if (!sec?.pinHash || !sec?.pinSalt) {
      onUnlock();
      return;
    }

    setChecking(true);
    setError('');
    try {
      const ok = await verifyPin(candidate, sec.pinSalt, sec.pinHash, sec.pinAlgo || 'pbkdf2');
      if (ok) {
        sound.gem();
        onUnlock();
        return;
      }
      sound.hurt();
      const nextFails = failCount + 1;
      setFailCount(nextFails);
      setPin('');
      if (nextFails >= 5) {
        setCooldownUntil(Date.now() + 3000);
        setError('Muitas tentativas. Aguarde 3 segundos.');
      } else {
        setError('Senha incorreta. Tente novamente.');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleDigit = (digit: string) => {
    if (checking || Date.now() < cooldownUntil) return;
    if (pin.length >= 4) return;
    sound.click();
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length === 4) {
      void tryVerifyPin(next);
    }
  };

  const handleDelete = () => {
    if (checking || pin.length === 0) return;
    sound.click();
    setPin((p) => p.slice(0, -1));
    setError('');
  };

  const handleBiometric = async () => {
    const credId = account.security?.biometricCredentialId;
    if (!credId || checking) return;
    setChecking(true);
    setError('');
    try {
      const res = await verifyBiometric(credId);
      if (res.ok) {
        sound.gem();
        onUnlock();
      } else {
        setError(res.error || 'Não foi possível validar a digital.');
      }
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (e.key === 'Escape' && onCancel && mode !== 'startup') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const heading =
    titleOverride ||
    (mode === 'startup'
      ? 'CONTA PROTEGIDA'
      : mode === 'switch'
      ? 'DESBLOQUEAR CONTA'
      : 'CONFIRMAR SENHA');

  const subtitle =
    subtitleOverride ||
    `Digite a senha de 4 dígitos de "${account.name}" (${account.characterName})${
      bioEnabled ? ' ou use sua digital.' : '.'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-[3px]">
      <div className="pixel-panel relative flex w-full max-w-sm flex-col gap-4 rounded-[8px] p-5 text-center">
        {onCancel && mode !== 'startup' && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancelar"
            className="absolute right-3 top-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] border border-[#4a5978] bg-[#1a2438] text-slate-300 hover:bg-[#24324d]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Header */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-amber-300/80 bg-amber-950/50 text-amber-200">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="font-pixel text-[11px] text-amber-300">{heading}</h2>
          <p className="text-xs leading-snug text-slate-300">{subtitle}</p>
        </div>

        {/* 4-digit PIN dots */}
        <div className="flex items-center justify-center gap-3 py-1" aria-label={`Dígitos inseridos: ${pin.length} de 4`}>
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pin.length;
            return (
              <div
                key={i}
                className={`flex h-11 w-11 items-center justify-center rounded-[6px] border-2 transition-all ${
                  error
                    ? 'border-rose-400 bg-rose-950/40'
                    : filled
                    ? 'border-amber-300 bg-amber-950/55 scale-105'
                    : 'border-[#3e4f6e] bg-[#0e1522]'
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-full transition-transform ${
                    filled ? 'scale-100 bg-amber-200 shadow-[0_0_8px_rgba(253,224,71,0.7)]' : 'scale-0'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Status / error */}
        <div className="min-h-[18px] text-[11px] font-semibold">
          {checking ? (
            <span className="text-sky-300">Verificando...</span>
          ) : error ? (
            <span className="text-rose-300">{error}</span>
          ) : cooldownSeconds > 0 ? (
            <span className="text-amber-300">Aguarde {cooldownSeconds}s...</span>
          ) : (
            <span className="text-slate-500">Use o teclado abaixo ou os números</span>
          )}
        </div>

        {/* Touch Keypad */}
        <div className="mx-auto grid w-full max-w-[240px] grid-cols-3 gap-2">
          {KEYPAD_KEYS.map((k) => {
            if (k === 'bio') {
              return bioEnabled ? (
                <button
                  key="bio"
                  type="button"
                  disabled={checking}
                  onClick={handleBiometric}
                  title={bioAvailable ? 'Desbloquear com digital' : 'Tentar usar digital'}
                  aria-label="Desbloquear com digital"
                  className="flex h-11 cursor-pointer items-center justify-center rounded-[6px] border-2 border-cyan-400/80 bg-cyan-950/55 text-cyan-200 hover:bg-cyan-900/65 active:translate-y-[1px] disabled:opacity-40"
                >
                  <Fingerprint className="h-5 w-5" />
                </button>
              ) : (
                <div key="bio-empty" />
              );
            }
            if (k === 'del') {
              return (
                <button
                  key="del"
                  type="button"
                  disabled={checking || pin.length === 0}
                  onClick={handleDelete}
                  aria-label="Apagar dígito"
                  className="flex h-11 cursor-pointer items-center justify-center rounded-[6px] border-2 border-[#3c4d6b] bg-[#162033] text-slate-200 hover:bg-[#1f2c45] active:translate-y-[1px] disabled:opacity-40"
                >
                  <Delete className="h-4 w-4" />
                </button>
              );
            }
            return (
              <button
                key={k}
                type="button"
                disabled={checking || cooldownSeconds > 0}
                onClick={() => handleDigit(k)}
                className="flex h-11 cursor-pointer items-center justify-center rounded-[6px] border-2 border-[#435578] bg-[#131d2f] font-pixel text-xs text-slate-100 hover:border-amber-300/70 hover:bg-[#1d2a42] active:translate-y-[1px] disabled:opacity-40"
              >
                {k}
              </button>
            );
          })}
        </div>

        {/* Prominent Fingerprint CTA if enabled */}
        {bioEnabled && (
          <button
            type="button"
            disabled={checking}
            onClick={handleBiometric}
            className="mx-auto flex w-full max-w-[240px] cursor-pointer items-center justify-center gap-2 rounded-[6px] border-2 border-cyan-400 bg-cyan-950/60 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-900/70 disabled:opacity-45"
          >
            <Fingerprint className="h-4 w-4" />
            Entrar com a digital
          </button>
        )}

        {/* Startup fallback options so user is never trapped */}
        {mode === 'startup' && (otherAccounts.length > 0 || onCreateNewAccount) && (
          <div className="flex flex-col gap-2 border-t border-[#2d3b54] pt-3">
            <div className="flex items-center justify-center gap-2">
              {otherAccounts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAccountsList((v) => !v)}
                  className="flex cursor-pointer items-center gap-1 rounded-[4px] border border-[#4a5978] bg-[#162033] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-[#22304a]"
                >
                  <Users className="h-3.5 w-3.5 text-sky-300" />
                  Trocar conta
                </button>
              )}
              {onCreateNewAccount && (
                <button
                  type="button"
                  onClick={onCreateNewAccount}
                  className="flex cursor-pointer items-center gap-1 rounded-[4px] border border-emerald-400/75 bg-emerald-950/55 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/65"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Nova conta
                </button>
              )}
            </div>

            {showAccountsList && (
              <div className="flex max-h-32 flex-col gap-1.5 overflow-y-auto rounded-[5px] border border-[#2d3b54] bg-[#0e1522] p-2">
                {otherAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      sound.click();
                      onSelectOtherAccount?.(acc.id);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-[4px] border border-[#35445e] bg-[#131b2b] px-2.5 py-1.5 text-left text-xs text-slate-200 hover:border-amber-300/70"
                  >
                    <span className="truncate font-semibold">
                      {acc.name}{' '}
                      <span className="font-normal text-slate-400">({acc.characterName})</span>
                    </span>
                    {hasAccountLock(acc) && <Lock className="h-3 w-3 shrink-0 text-amber-300" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
