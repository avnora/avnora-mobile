/**
 * AvnoraMobile Core - 16 Built-in Native Device & OS Plugins (with Web/Node fallbacks)
 */
import { Bridge } from './Bridge.js';

export const Haptics = {
  impact: (style = 'medium') => Bridge.isNative() ? Bridge.invoke('Haptics', 'impact', { style }) : Promise.resolve(true),
  vibrate: (ms = 50) => Bridge.isNative() ? Bridge.invoke('Haptics', 'vibrate', { ms }) : Promise.resolve(true),
  selection: () => Bridge.isNative() ? Bridge.invoke('Haptics', 'selection') : Promise.resolve(true),
};

export const Camera = {
  takePhoto: (opts = {}) => Bridge.invoke('Camera', 'takePhoto', opts),
  pickImage: (opts = {}) => Bridge.invoke('Camera', 'pickImage', opts),
};

export const Geolocation = {
  getCurrentPosition: () => Bridge.invoke('Geolocation', 'getCurrentPosition'),
  watchPosition: (opts = {}) => Bridge.invoke('Geolocation', 'watchPosition', opts),
};

export const Clipboard = {
  _buf: '',
  async write(text) {
    if (Bridge.isNative()) return Bridge.invoke('Clipboard', 'write', { text });
    this._buf = String(text);
    return true;
  },
  async read() {
    if (Bridge.isNative()) return (await Bridge.invoke('Clipboard', 'read'))?.text ?? '';
    return this._buf;
  },
};

export const Share = {
  canShare: () => Promise.resolve(true),
  share: (payload) => Bridge.invoke('Share', 'share', payload),
};

export const Network = {
  getStatus: async () => Bridge.isNative() ? Bridge.invoke('Network', 'getStatus') : { connected: true, type: 'wifi' },
  isOnline: async () => (await Network.getStatus()).connected !== false,
};

export const Battery = {
  getLevel: async () => Bridge.isNative() ? (await Bridge.invoke('Battery', 'getLevel')).level : 1.0,
  isCharging: async () => Bridge.isNative() ? (await Bridge.invoke('Battery', 'isCharging')).charging : false,
};

export const Biometrics = {
  isAvailable: async () => Bridge.isNative() ? (await Bridge.invoke('Biometrics', 'isAvailable')).available : false,
  authenticate: (reason = 'Verify identity') => Bridge.invoke('Biometrics', 'authenticate', { reason }),
};

export const Toast = {
  show: (message, duration = 'short') => Bridge.invoke('Toast', 'show', { message, duration }),
};

export const Dialog = {
  alert: (title, message) => Bridge.invoke('Dialog', 'alert', { title, message }),
  confirm: (title, message) => Bridge.invoke('Dialog', 'confirm', { title, message }),
  prompt: (title, message) => Bridge.invoke('Dialog', 'prompt', { title, message }),
};

export const Browser = {
  open: (url) => Bridge.invoke('Browser', 'open', { url }),
  close: () => Bridge.invoke('Browser', 'close'),
};

export const StatusBar = {
  setStyle: (style = 'dark') => Bridge.invoke('StatusBar', 'setStyle', { style }),
  setColor: (color = '#0B0D0E') => Bridge.invoke('StatusBar', 'setColor', { color }),
  hide: () => Bridge.invoke('StatusBar', 'hide'),
  show: () => Bridge.invoke('StatusBar', 'show'),
};

export const SplashScreen = {
  show: () => Bridge.invoke('SplashScreen', 'show'),
  hide: () => Bridge.invoke('SplashScreen', 'hide'),
};

export const Keyboard = {
  show: () => Bridge.invoke('Keyboard', 'show'),
  hide: () => Bridge.invoke('Keyboard', 'hide'),
};

export const Filesystem = {
  _fs: new Map(),
  async writeFile(path, data) {
    if (Bridge.isNative()) return Bridge.invoke('Filesystem', 'writeFile', { path, data });
    this._fs.set(path, data);
    return true;
  },
  async readFile(path) {
    if (Bridge.isNative()) return (await Bridge.invoke('Filesystem', 'readFile', { path }))?.data ?? null;
    return this._fs.has(path) ? this._fs.get(path) : null;
  },
  async deleteFile(path) {
    if (Bridge.isNative()) return Bridge.invoke('Filesystem', 'deleteFile', { path });
    return this._fs.delete(path);
  },
  async exists(path) {
    if (Bridge.isNative()) return Boolean((await Bridge.invoke('Filesystem', 'exists', { path }))?.exists);
    return this._fs.has(path);
  },
};

export const Permissions = {
  check: (name) => Bridge.invoke('Permissions', 'check', { name }),
  request: (name) => Bridge.invoke('Permissions', 'request', { name }),
};
