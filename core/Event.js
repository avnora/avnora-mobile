/**
 * AvnoraMobile Core - Event Bus
 */
export const Event = {
  _listeners: new Map(),

  listen(event, handler) {
    if (!this._listeners.has(event)) this._listeners.set(event, []);
    this._listeners.get(event).push(handler);
  },

  dispatch(event, payload = {}) {
    const list = this._listeners.get(event) || [];
    for (const fn of list) fn(payload);
    return list.length;
  },

  clear(event = null) {
    if (event === null) this._listeners.clear();
    else this._listeners.delete(event);
  },
};
