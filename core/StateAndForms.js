/**
 * AvnoraMobile Core - Reactive State, Validator, Theme, Lifecycle, BackHandler, Orientation, Badge, AppReview
 */
import { Bridge } from './Bridge.js';

export function createState(initial = {}) {
  let state = { ...initial };
  const listeners = new Set();
  return {
    get: () => state,
    set(patch) {
      state = typeof patch === 'function' ? { ...state, ...patch(state) } : { ...state, ...patch };
      listeners.forEach((fn) => fn(state));
      return state;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

export const Validator = {
  validate(data, rules) {
    const errors = {};
    for (const [field, ruleStr] of Object.entries(rules)) {
      const ruleList = Array.isArray(ruleStr) ? ruleStr : String(ruleStr).split('|');
      const val = data[field];
      const empty = val === undefined || val === null || val === '';
      if (!ruleList.includes('required') && empty) continue;

      for (const rule of ruleList) {
        const [name, param] = rule.split(':');
        if (name === 'required' && empty) {
          (errors[field] ??= []).push(`The ${field} field is required.`);
        } else if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val))) {
          (errors[field] ??= []).push(`The ${field} must be a valid email.`);
        } else if (name === 'min' && String(val).length < Number(param)) {
          (errors[field] ??= []).push(`The ${field} must be at least ${param} characters.`);
        } else if (name === 'max' && String(val).length > Number(param)) {
          (errors[field] ??= []).push(`The ${field} may not exceed ${param} characters.`);
        } else if (name === 'numeric' && Number.isNaN(Number(val))) {
          (errors[field] ??= []).push(`The ${field} must be numeric.`);
        } else if (name === 'in' && !String(param).split(',').includes(String(val))) {
          (errors[field] ??= []).push(`The selected ${field} is invalid.`);
        }
      }
    }
    return { ok: Object.keys(errors).length === 0, errors };
  },
};

export const Theme = {
  _mode: 'dark',
  tokens: {
    dark: { bg: '#0B0D0E', surface: '#16181A', text: '#F3F5F6', border: '#2B2E31', accent: '#EF6505' },
    light: { bg: '#F8F9FA', surface: '#FFFFFF', text: '#101214', border: '#DFE0E0', accent: '#EF6505' },
  },
  getTheme: () => Theme._mode,
  setTheme: (mode) => { Theme._mode = mode === 'light' ? 'light' : 'dark'; return Theme.tokens[Theme._mode]; },
  toggle: () => Theme.setTheme(Theme._mode === 'dark' ? 'light' : 'dark'),
};

export const Lifecycle = {
  _hooks: { foreground: [], background: [], lowMemory: [] },
  onForeground: (fn) => Lifecycle._hooks.foreground.push(fn),
  onBackground: (fn) => Lifecycle._hooks.background.push(fn),
  onLowMemory: (fn) => Lifecycle._hooks.lowMemory.push(fn),
  trigger: (event) => { (Lifecycle._hooks[event] || []).forEach((fn) => fn()); },
};

export const BackHandler = {
  _handlers: [],
  register: (fn) => BackHandler._handlers.push(fn),
  dispatch() {
    for (let i = BackHandler._handlers.length - 1; i >= 0; i--) {
      if (BackHandler._handlers[i]() === true) return true;
    }
    return false;
  },
};

export const ScreenOrientation = {
  _current: 'portrait',
  lock: async (orientation = 'portrait') => { ScreenOrientation._current = orientation; return Bridge.invoke('ScreenOrientation', 'lock', { orientation }); },
  unlock: async () => Bridge.invoke('ScreenOrientation', 'unlock'),
  get: () => ScreenOrientation._current,
};

export const Badge = {
  _count: 0,
  set: async (count) => { Badge._count = Math.max(0, Number(count) || 0); return Bridge.invoke('Badge', 'set', { count: Badge._count }); },
  clear: async () => { Badge._count = 0; return Bridge.invoke('Badge', 'clear'); },
  get: () => Badge._count,
};

export const AppReview = {
  requestReview: () => Bridge.invoke('AppReview', 'requestReview'),
};
