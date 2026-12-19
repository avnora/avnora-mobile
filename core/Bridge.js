/**
 * AvnoraMobile Core - JS-to-Native Bridge (Android WebView + iOS WKWebView + Web Fallback)
 */
export const Bridge = {
  getPlatform() {
    if (typeof globalThis.window !== 'undefined') {
      if (globalThis.window.AvnoraAndroid) return 'android';
      if (globalThis.window.webkit?.messageHandlers?.avnora) return 'ios';
      return 'web';
    }
    return 'node';
  },

  isNative() {
    const p = this.getPlatform();
    return p === 'android' || p === 'ios';
  },

  async invoke(plugin, method, args = {}) {
    const platform = this.getPlatform();
    if (platform === 'android') {
      const raw = globalThis.window.AvnoraAndroid.invoke(plugin, method, JSON.stringify(args));
      return JSON.parse(raw);
    }
    if (platform === 'ios') {
      return new Promise((resolve, reject) => {
        const id = 'nx_' + Math.random().toString(36).slice(2, 10);
        globalThis.window.__avnoraCallbacks = globalThis.window.__avnoraCallbacks || {};
        globalThis.window.__avnoraCallbacks[id] = { resolve, reject };
        globalThis.window.webkit.messageHandlers.avnora.postMessage({ id, plugin, method, args });
      });
    }
    return { ok: true, platform, plugin, method, args, fallback: true };
  },
};
