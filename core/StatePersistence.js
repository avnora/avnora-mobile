/**
 * AvnoraMobile Core - Auto-Persisting Reactive Store
 */
import { Store } from './Store.js';
import { createState } from './StateAndForms.js';

export async function createPersistedState(storageKey, initial = {}) {
  const saved = await Store.get(storageKey, null);
  const store = createState(saved && typeof saved === 'object' ? { ...initial, ...saved } : initial);
  const origSet = store.set.bind(store);

  store.set = async (patch) => {
    const next = origSet(patch);
    await Store.set(storageKey, next);
    return next;
  };

  return store;
}
