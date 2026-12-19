/**
 * AvnoraMobile Core - Mobile Background Fetch & Periodic Sync Tasks
 */
export const BackgroundTasks = {
  _tasks: new Map(),

  register(name, fn) {
    this._tasks.set(name, { fn, lastRun: 0, runs: 0 });
  },

  async run(name) {
    const entry = this._tasks.get(name);
    if (!entry) throw new Error(`Background task '${name}' not registered.`);
    const res = await entry.fn();
    entry.lastRun = Date.now();
    entry.runs++;
    return res;
  },

  list() {
    return [...this._tasks.keys()];
  },

  clear() {
    this._tasks.clear();
  },
};
