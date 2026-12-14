// AES-GCM settings vault. Passphrase-derived key via PBKDF2-SHA-256.
// Output layout: base64url( salt(16) || iv(12) || ciphertext ).

const PBKDF2_ITERATIONS = 100_000
const SALT_BYTES = 16
const IV_BYTES = 12
const KEY_LENGTH = 256

export class VaultError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'VaultError'
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  const base64 = btoa(binary)
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(s: string): Uint8Array {
  const padded = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)
  const binary = atob(padded)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i)
  return out
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const subtle = globalThis.crypto.subtle
  const material = await subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  )
  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    material,
    { name: 'AES-GCM', length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  )
}

export async function encryptJSON(data: unknown, passphrase: string): Promise<string> {
  const subtle = globalThis.crypto.subtle
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES))
  const key = await deriveKey(passphrase, salt)
  const plaintext = new TextEncoder().encode(JSON.stringify(data))
  const cipher = new Uint8Array(
    await subtle.encrypt(
      { name: 'AES-GCM', iv: iv as unknown as BufferSource },
      key,
      plaintext as unknown as BufferSource
    )
  )
  const packed = new Uint8Array(salt.length + iv.length + cipher.length)
  packed.set(salt, 0)
  packed.set(iv, salt.length)
  packed.set(cipher, salt.length + iv.length)
  return toBase64Url(packed)
}

export async function decryptJSON<T>(ciphertext: string, passphrase: string): Promise<T> {
  const subtle = globalThis.crypto.subtle
  let packed: Uint8Array
  try {
    packed = fromBase64Url(ciphertext)
  } catch {
    throw new VaultError('Vault payload is not valid base64url.')
  }
  if (packed.length < SALT_BYTES + IV_BYTES + 1) {
    throw new VaultError('Vault payload is too short.')
  }
  const salt = packed.slice(0, SALT_BYTES)
  const iv = packed.slice(SALT_BYTES, SALT_BYTES + IV_BYTES)
  const body = packed.slice(SALT_BYTES + IV_BYTES)
  const key = await deriveKey(passphrase, salt)
  let plain: ArrayBuffer
  try {
    plain = await subtle.decrypt(
      { name: 'AES-GCM', iv: iv as unknown as BufferSource },
      key,
      body as unknown as BufferSource
    )
  } catch {
    throw new VaultError('Could not decrypt vault payload.')
  }
  try {
    const text = new TextDecoder().decode(plain)
    return JSON.parse(text) as T
  } catch {
    throw new VaultError('Vault payload decrypted but did not parse as JSON.')
  }
}
