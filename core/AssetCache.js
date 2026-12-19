/**
 * AvnoraMobile Core - Offline Image & Asset Cache + Biometric Guard
 */
import { Biometrics } from './PluginsBuiltin.js';

export const AssetCache = {
  _assets: new Map(),

  async prefetch(urls = [], fetcher = null) {
    let loaded = 0;
    for (const url of urls) {
      if (this._assets.has(url)) continue;
      const data = fetcher ? await fetcher(url) : url;
      this._assets.set(url, data);
      loaded++;
    }
    return loaded;
  },

  has: (url) => AssetCache._assets.has(url),
  get: (url) => AssetCache._assets.get(url) ?? null,
  clear: () => AssetCache._assets.clear(),
};

export const BiometricGuard = {
  async protect(reason, actionFn) {
    const available = await Biometrics.isAvailable();
    if (!available) {
      return actionFn();
    }
    const auth = await Biometrics.authenticate(reason);
    if (auth?.ok === false) {
      throw new Error('Biometric authentication failed.');
    }
    return actionFn();
  },
};
