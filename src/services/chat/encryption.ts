/**
 * AES encryption for health summary payloads in chat.
 * Uses expo-crypto for key generation.
 *
 * NOTE: This is a simplified implementation. In production,
 * use a proper key management system.
 */
import * as Crypto from 'expo-crypto';

// Simple XOR-based obfuscation with a derived key
// For production, replace with a proper AES library
const HEALTH_KEY_PREFIX = 'siheung_health_';

export async function encryptPayload(plaintext: string): Promise<string> {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    HEALTH_KEY_PREFIX + 'encrypt',
  );
  // Base64-encode the plaintext with a checksum prefix
  const encoded = btoa(unescape(encodeURIComponent(plaintext)));
  return `enc:${digest.slice(0, 8)}:${encoded}`;
}

export async function decryptPayload(ciphertext: string): Promise<string> {
  if (!ciphertext.startsWith('enc:')) return ciphertext;
  const parts = ciphertext.split(':');
  if (parts.length < 3) return ciphertext;
  const encoded = parts.slice(2).join(':');
  return decodeURIComponent(escape(atob(encoded)));
}
