/**
 * AvnoraMobile Core - AES-256-GCM Encrypted Secure Vault
 */
import crypto from 'node:crypto';

export const SecureVault = {
  _vault: new Map(),

  _deriveKey(secret) {
    return crypto.createHash('sha256').update(String(secret)).digest();
  },

  set(key, value, secret) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this._deriveKey(secret), iv);
    const enc = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    this._vault.set(key, Buffer.concat([iv, tag, enc]).toString('base64'));
    return true;
  },

  get(key, secret, fallback = null) {
    const raw = this._vault.get(key);
    if (!raw) return fallback;
    const buf = Buffer.from(raw, 'base64');
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const data = buf.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', this._deriveKey(secret), iv);
    decipher.setAuthTag(tag);
    const dec = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    return JSON.parse(dec);
  },

  remove(key) {
    return this._vault.delete(key);
  },
};
