/**
 * AvnoraMobile Core - App Services (Push, Update, DeepLink, Auth, Http, Cache, OfflineQueue, Logger, Analytics, FeatureFlags, I18n, Security)
 */
import crypto from 'node:crypto';
import { Bridge } from './Bridge.js';
import { Store } from './Store.js';
import { Network } from './PluginsBuiltin.js';

export const Push = {
  _handlers: [],
  register: () => Bridge.invoke('Push', 'register'),
  onMessage: (fn) => { Push._handlers.push(fn); },
  scheduleLocal: (title, body, delaySec = 0) => Bridge.invoke('Push', 'scheduleLocal', { title, body, delaySec }),
  cancelAll: () => Bridge.invoke('Push', 'cancelAll'),
  _emit: (msg) => { Push._handlers.forEach((fn) => fn(msg)); },
};

export const AppUpdate = {
  _version: '1.0.0',
  getVersion: () => AppUpdate._version,
  checkForUpdate: async (latestVersion) => ({
    current: AppUpdate._version,
    latest: latestVersion || AppUpdate._version,
    updateAvailable: Boolean(latestVersion && latestVersion !== AppUpdate._version),
  }),
  applyUpdate: async (newVersion) => { AppUpdate._version = newVersion; return true; },
};

export const DeepLink = {
  _handlers: [],
  parse(url) {
    const u = new URL(url);
    return { scheme: u.protocol.replace(':', ''), host: u.host, path: u.pathname, query: Object.fromEntries(u.searchParams) };
  },
  registerHandler: (fn) => { DeepLink._handlers.push(fn); },
  handle: (url) => { const parsed = DeepLink.parse(url); DeepLink._handlers.forEach((fn) => fn(parsed)); return parsed; },
};

export const Auth = {
  TOKEN_KEY: '_avnora_auth_token',
  setToken: (token) => Store.set(Auth.TOKEN_KEY, token),
  getToken: () => Store.get(Auth.TOKEN_KEY, null),
  isAuthenticated: async () => Boolean(await Auth.getToken()),
  logout: () => Store.remove(Auth.TOKEN_KEY),
};

export const Http = {
  _baseUrl: '',
  withBaseUrl: (url) => { Http._baseUrl = url.replace(/\/+$/, ''); return Http; },
  async request(method, path, body = null, headers = {}) {
    const token = await Auth.getToken();
    const hdrs = { 'Content-Type': 'application/json', ...headers };
    if (token) hdrs.Authorization = `Bearer ${token}`;
    const url = path.startsWith('http') ? path : `${Http._baseUrl}${path}`;
    const res = await fetch(url, { method, headers: hdrs, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, ok: res.ok, body: text, json };
  },
  get: (path, headers) => Http.request('GET', path, null, headers),
  post: (path, body, headers) => Http.request('POST', path, body, headers),
  put: (path, body, headers) => Http.request('PUT', path, body, headers),
  delete: (path, headers) => Http.request('DELETE', path, null, headers),
};

export const Cache = {
  _map: new Map(),
  put(key, value, ttlSec = 300) {
    Cache._map.set(key, { value, exp: ttlSec > 0 ? Date.now() + ttlSec * 1000 : 0 });
  },
  get(key, fallback = null) {
    const entry = Cache._map.get(key);
    if (!entry) return fallback;
    if (entry.exp > 0 && Date.now() > entry.exp) { Cache._map.delete(key); return fallback; }
    return entry.value;
  },
  async remember(key, ttlSec, fn) {
    const sentinel = Symbol('miss');
    const hit = Cache.get(key, sentinel);
    if (hit !== sentinel) return hit;
    const val = await fn();
    Cache.put(key, val, ttlSec);
    return val;
  },
  forget: (key) => Cache._map.delete(key),
  clear: () => Cache._map.clear(),
};

export const OfflineQueue = {
  _jobs: [],
  enqueue(action, payload = {}) {
    OfflineQueue._jobs.push({ id: OfflineQueue._jobs.length + 1, action, payload, createdAt: Date.now() });
    return OfflineQueue._jobs.length;
  },
  pendingCount: () => OfflineQueue._jobs.length,
  async flush(runner) {
    if (!(await Network.isOnline())) return 0;
    let processed = 0;
    while (OfflineQueue._jobs.length > 0) {
      const job = OfflineQueue._jobs.shift();
      await runner(job);
      processed++;
    }
    return processed;
  },
};

export const Logger = {
  _logs: [],
  _push(level, msg) { Logger._logs.push({ level, msg, ts: new Date().toISOString() }); },
  info: (msg) => Logger._push('INFO', msg),
  warn: (msg) => Logger._push('WARN', msg),
  error: (msg) => Logger._push('ERROR', msg),
  getLogs: () => [...Logger._logs],
  clear: () => { Logger._logs = []; },
};

export const Analytics = {
  _events: [],
  _userId: null,
  identify: (id) => { Analytics._userId = id; },
  track: (event, props = {}) => { Analytics._events.push({ event, props, userId: Analytics._userId, ts: Date.now() }); },
  screen: (name) => Analytics.track('screen_view', { name }),
  getEvents: () => [...Analytics._events],
};

export const FeatureFlags = {
  _flags: new Map(),
  define: (k, resolver) => FeatureFlags._flags.set(k, resolver),
  enable: (k) => FeatureFlags._flags.set(k, true),
  disable: (k) => FeatureFlags._flags.set(k, false),
  active: (k, ctx = null) => {
    const r = FeatureFlags._flags.get(k);
    return typeof r === 'function' ? Boolean(r(ctx)) : Boolean(r);
  },
};

export const I18n = {
  _locale: 'en',
  _packs: new Map(),
  setLocale: (loc) => { I18n._locale = loc; },
  getLocale: () => I18n._locale,
  load: (loc, dict) => I18n._packs.set(loc, dict),
  t(key, params = {}) {
    const dict = I18n._packs.get(I18n._locale) || {};
    let str = dict[key] ?? key;
    for (const [k, v] of Object.entries(params)) str = str.replaceAll(`:${k}`, String(v));
    return str;
  },
};

export const Security = {
  hashSha256: (text) => crypto.createHash('sha256').update(text).digest('hex'),
  randomToken: (bytes = 32) => crypto.randomBytes(bytes).toString('hex'),
  hmacSign: (secret, text) => crypto.createHmac('sha256', secret).update(text).digest('hex'),
  hmacVerify: (secret, text, sig) => {
    const expected = Security.hmacSign(secret, text);
    return expected.length === sig.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  },
};
