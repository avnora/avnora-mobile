/**
 * AvnoraMobile Core - Native UI Controls & Off-Thread Compute (beats React Native JS-thread jank)
 */
import { Worker } from 'node:worker_threads';
import { Bridge } from './Bridge.js';

export const NativeUI = {
  alert: (title, message, button = 'OK') => Bridge.invoke('NativeUI', 'alert', { title, message, button }),
  actionSheet: (title, options = []) => Bridge.invoke('NativeUI', 'actionSheet', { title, options }),
  bottomSheet: (screen, props = {}) => Bridge.invoke('NativeUI', 'bottomSheet', { screen, props }),
  tabBar: (tabs = []) => Bridge.invoke('NativeUI', 'tabBar', { tabs }),
  safeArea: () => Bridge.isNative() ? Bridge.invoke('NativeUI', 'safeArea') : Promise.resolve({ top: 0, bottom: 0, left: 0, right: 0 }),
};

export const NativeThread = {
  /**
   * Run CPU-heavy work on a background worker thread so the UI thread stays at 60/120fps.
   */
  run(fn, arg = null) {
    return new Promise((resolve, reject) => {
      const code = `
        import { parentPort, workerData } from 'node:worker_threads';
        const fn = (${fn.toString()});
        Promise.resolve(fn(workerData)).then((r) => parentPort.postMessage({ ok: true, r })).catch((e) => parentPort.postMessage({ ok: false, err: e.message }));
      `;
      const w = new Worker(code, { eval: true, workerData: arg, type: 'module' });
      w.on('message', (m) => (m.ok ? resolve(m.r) : reject(new Error(m.err))));
      w.on('error', reject);
    });
  },
};
