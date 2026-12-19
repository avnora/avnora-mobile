/**
 * AvnoraMobile Core - Crash Reporter & 60fps Performance Profiler
 */
export const CrashReporter = {
  _reports: [],

  capture(error, context = {}) {
    const entry = {
      id: this._reports.length + 1,
      name: error?.name || 'Error',
      message: error?.message || String(error),
      stack: error?.stack || null,
      context,
      ts: new Date().toISOString(),
    };
    this._reports.push(entry);
    return entry;
  },

  getReports() {
    return [...this._reports];
  },

  clear() {
    this._reports = [];
  },
};

export const PerfMonitor = {
  _metrics: [],

  async measure(label, fn) {
    const start = performance.now();
    const result = await fn();
    const ms = Number((performance.now() - start).toFixed(3));
    this._metrics.push({ label, ms, jank: ms > 16.67, ts: Date.now() });
    return { result, ms, jank: ms > 16.67 };
  },

  getMetrics() {
    return [...this._metrics];
  },

  clear() {
    this._metrics = [];
  },
};
