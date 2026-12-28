export type PinHashAlgo = 'pbkdf2' | 'fnv';

export interface PinHashResult {
  hash: string;
  salt: string;
  algo: PinHashAlgo;
}

export interface BiometricResult {
  ok: boolean;
  credentialId?: string;
  error?: string;
}

const PIN_REGEX = /^\d{4}$/;
const PBKDF2_ITERATIONS = 100_000;

export function isValidPin(pin: string): boolean {
  return PIN_REGEX.test(pin);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function base64UrlEncode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): ArrayBuffer {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function fallbackSaltedHash(pin: string, salt: string): string {
  const input = `${salt}:cavernas-v1:${pin}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i);
      h1 ^= c + round;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c << 1) ^ (h1 >>> 13);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint8Array(16);
    crypto.getRandomValues(buf);
    return bytesToHex(buf);
  }
  // Safe fallback for environments without Web Crypto
  return `${Date.now().toString(16)}_${Math.random().toString(16).slice(2, 14)}`;
}

async function derivePbkdf2Hex(pin: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(`${salt}:cavernas-pin-v1`),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPin(pin: string): Promise<PinHashResult> {
  if (!isValidPin(pin)) {
    throw new Error('A senha precisa ter exatamente 4 dígitos.');
  }
  const salt = generateSalt();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hash = await derivePbkdf2Hex(pin, salt);
    return { hash, salt, algo: 'pbkdf2' };
  }
  return { hash: fallbackSaltedHash(pin, salt), salt, algo: 'fnv' };
}

export async function verifyPin(
  pin: string,
  salt: string,
  expectedHash: string,
  algo: PinHashAlgo = 'pbkdf2'
): Promise<boolean> {
  if (!isValidPin(pin) || !salt || !expectedHash) return false;
  if (algo === 'pbkdf2' && typeof crypto !== 'undefined' && crypto.subtle) {
    const computed = await derivePbkdf2Hex(pin, salt);
    return constantTimeEqual(computed, expectedHash);
  }
  if (algo === 'fnv') {
    const computed = fallbackSaltedHash(pin, salt);
    return constantTimeEqual(computed, expectedHash);
  }
  return false;
}

export async function isBiometricSupported(): Promise<boolean> {
  try {
    if (
      typeof window === 'undefined' ||
      !window.PublicKeyCredential ||
      typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function'
    ) {
      return false;
    }
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

function mapBiometricError(err: unknown): string {
  const name = err instanceof Error ? err.name : '';
  if (name === 'NotAllowedError') {
    return 'Verificação cancelada ou bloqueada pelo navegador. Use sua senha de 4 dígitos.';
  }
  if (name === 'SecurityError') {
    return 'A digital não está disponível nesta janela. Abra o jogo direto no celular ou use a senha de 4 dígitos.';
  }
  if (name === 'NotSupportedError' || name === 'InvalidStateError') {
    return 'Este dispositivo não suporta login por digital. Use a senha de 4 dígitos.';
  }
  return 'Não foi possível usar a digital agora. Digite sua senha de 4 dígitos.';
}

export async function registerBiometric(
  accountId: string,
  accountName: string
): Promise<BiometricResult> {
  const supported = await isBiometricSupported();
  if (!supported || typeof navigator === 'undefined' || !navigator.credentials?.create) {
    return {
      ok: false,
      error: 'Digital indisponível neste aparelho/navegador. Você pode usar apenas a senha de 4 dígitos.',
    };
  }

  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const encoder = new TextEncoder();
    const userIdBytes = encoder.encode(accountId).slice(0, 64);

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'As Cavernas Perdidas' },
        user: {
          id: userIdBytes,
          name: accountName || 'jogador',
          displayName: accountName || 'Jogador',
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },
          { alg: -257, type: 'public-key' },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60_000,
        attestation: 'none',
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return { ok: false, error: 'Cadastro de digital cancelado.' };
    }

    return {
      ok: true,
      credentialId: base64UrlEncode(credential.rawId),
    };
  } catch (err) {
    return { ok: false, error: mapBiometricError(err) };
  }
}

export async function verifyBiometric(credentialId: string): Promise<BiometricResult> {
  const supported = await isBiometricSupported();
  if (!supported || typeof navigator === 'undefined' || !navigator.credentials?.get) {
    return {
      ok: false,
      error: 'Digital indisponível neste aparelho/navegador. Use sua senha de 4 dígitos.',
    };
  }

  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            id: base64UrlDecode(credentialId),
            type: 'public-key',
            transports: ['internal'],
          },
        ],
        userVerification: 'required',
        timeout: 60_000,
      },
    });

    if (!assertion) {
      return { ok: false, error: 'Verificação por digital cancelada.' };
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, error: mapBiometricError(err) };
  }
}
