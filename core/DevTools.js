/**
 * AvnoraMobile Core - In-App DevTools Diagnostic Snapshot
 */
import { AppLauncher } from './AppLauncher.js';
import { CrashReporter, PerfMonitor } from './CrashAndPerf.js';
import { Logger, OfflineQueue } from './AppServices.js';

export const DevTools = {
  snapshot(app = null) {
    return {
      ts: new Date().toISOString(),
      capabilities: AppLauncher.getCapabilities(),
      route: app?.router?.current || null,
      history: app?.router?.history || [],
      pendingOfflineJobs: OfflineQueue.pendingCount(),
      perfMetrics: PerfMonitor.getMetrics(),
      crashReports: CrashReporter.getReports(),
      recentLogs: Logger.getLogs().slice(-10),
    };
  },
};
