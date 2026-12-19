/**
 * AvnoraMobile Core - Offline-to-Cloud Delta Sync Engine (syncs MobileDb changes to AvnoraPHP)
 */
import { Network } from './PluginsBuiltin.js';

export const SyncEngine = {
  _changelog: [],

  track(table, recordId, operation, data = {}) {
    this._changelog.push({
      id: this._changelog.length + 1,
      table,
      recordId,
      operation,
      data,
      ts: Date.now(),
    });
  },

  pending() {
    return [...this._changelog];
  },

  async push(endpoint, sender) {
    if (!(await Network.isOnline()) || this._changelog.length === 0) {
      return { synced: 0, remaining: this._changelog.length };
    }
    const batch = [...this._changelog];
    const res = await sender(endpoint, { changes: batch });
    if (res?.ok !== false) {
      this._changelog = [];
      return { synced: batch.length, remaining: 0 };
    }
    return { synced: 0, remaining: this._changelog.length };
  },

  clear() {
    this._changelog = [];
  },
};
