import { describe, expect, it } from 'vitest'
import { decryptJSON, encryptJSON, VaultError } from './vault'

const sample = {
  groq: { apiKey: 'test-key', model: 'llama-3.1-8b-instant' }
}

describe('vault', () => {
  it('round-trips an object through encrypt + decrypt with the same passphrase', async () => {
    const ct = await encryptJSON(sample, 'pw-123')
    const plain = await decryptJSON<typeof sample>(ct, 'pw-123')
    expect(plain).toEqual(sample)
  })

  it('rejects decryption with the wrong passphrase', async () => {
    const ct = await encryptJSON(sample, 'pw-123')
    await expect(decryptJSON(ct, 'pw-124')).rejects.toBeInstanceOf(VaultError)
  })

  it('produces different ciphertexts on repeat encrypts of the same input', async () => {
    const a = await encryptJSON(sample, 'pw-123')
    const b = await encryptJSON(sample, 'pw-123')
    expect(a).not.toBe(b)
  })
})
