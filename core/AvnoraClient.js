/**
 * AvnoraMobile Core - Full-Stack Connector for AvnoraPHP Backends
 * Automatically attaches Bearer tokens, Idempotency-Key headers, and queues offline mutations.
 */
import crypto from 'node:crypto';
import { Auth, Http } from './AppServices.js';
import { Network } from './PluginsBuiltin.js';
import { SyncEngine } from './SyncEngine.js';

export const AvnoraClient = {
  _baseUrl: '',

  connect(baseUrl) {
    this._baseUrl = baseUrl.replace(/\/+$/, '');
    Http.withBaseUrl(this._baseUrl);
    return this;
  },

  async mutate(method, path, payload = {}, sender = null) {
    const idempotencyKey = crypto.randomUUID();
    if (!(await Network.isOnline())) {
      SyncEngine.track(path, idempotencyKey, method, payload);
      return { ok: true, queued: true, idempotencyKey };
    }
    if (sender) {
      return sender(method, `${this._baseUrl}${path}`, payload, { 'Idempotency-Key': idempotencyKey });
    }
    return Http.request(method, path, payload, { 'Idempotency-Key': idempotencyKey });
  },

  async setAuthToken(token) {
    return Auth.setToken(token);
  },

  async clearAuth() {
    return Auth.logout();
  },
};
