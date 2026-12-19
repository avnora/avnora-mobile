/**
 * AvnoraMobile Core - Unified Permission Batch Manager
 */
import { Permissions } from './PluginsBuiltin.js';

export const AppPermissions = {
  async ensure(names = []) {
    const results = {};
    for (const name of names) {
      const current = await Permissions.check(name);
      if (current?.granted) {
        results[name] = true;
      } else {
        const req = await Permissions.request(name);
        results[name] = req?.granted !== false;
      }
    }
    return {
      allGranted: Object.values(results).every(Boolean),
      results,
    };
  },
};
