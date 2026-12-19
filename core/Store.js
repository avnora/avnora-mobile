/**
 * AvnoraMobile Core - Local Storage & Device & Plugins
 */
import { Bridge } from './Bridge.js';

export const Store = {
  _mem: new Map(),
  async set(key, value) {
    if (Bridge.isNative()) return Bridge.invoke('Store', 'set', { key, value });
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
    else this._mem.set(key, value);
    return true;
  },
  async get(key, fallback = null) {
    if (Bridge.isNative()) {
      const res = await Bridge.invoke('Store', 'get', { key });
      return res?.value ?? fallback;
    }
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    }
    return this._mem.has(key) ? this._mem.get(key) : fallback;
  },
  async remove(key) {
    if (Bridge.isNative()) return Bridge.invoke('Store', 'remove', { key });
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    else this._mem.delete(key);
    return true;
  },
};

export const Device = {
  async getInfo() {
    if (Bridge.isNative()) return Bridge.invoke('Device', 'getInfo');
    return {
      platform: Bridge.getPlatform(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'node',
      isVirtual: false,
    };
  },
};

export const Plugins = {
  _registry: new Map(),
  register(name, impl) {
    this._registry.set(name, impl);
  },
  get(name) {
    return this._registry.get(name) || null;
  },
  list() {
    return [...this._registry.keys()];
  },
};
