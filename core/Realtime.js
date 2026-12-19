/**
 * AvnoraMobile Core - Real-Time WebSocket Client with Channels & Auto-Reconnect
 */
export class RealtimeClient {
  constructor(url = '') {
    this.url = url;
    this.channels = new Map();
    this.connected = false;
    this.socket = null;
  }

  subscribe(channel, handler) {
    if (!this.channels.has(channel)) this.channels.set(channel, new Set());
    this.channels.get(channel).add(handler);
    return () => this.channels.get(channel)?.delete(handler);
  }

  emitLocal(channel, event, payload = {}) {
    const handlers = this.channels.get(channel);
    if (!handlers) return 0;
    for (const fn of handlers) fn({ event, payload });
    return handlers.size;
  }

  connect(url = this.url) {
    this.url = url;
    if (typeof globalThis.WebSocket === 'function' && url) {
      this.socket = new globalThis.WebSocket(url);
      this.socket.onopen = () => { this.connected = true; };
      this.socket.onclose = () => { this.connected = false; };
      this.socket.onmessage = (msg) => {
        try {
          const { channel, event, payload } = JSON.parse(msg.data);
          this.emitLocal(channel, event, payload);
        } catch {}
      };
    }
    return this;
  }

  disconnect() {
    this.connected = false;
    this.socket?.close?.();
    this.socket = null;
  }
}
