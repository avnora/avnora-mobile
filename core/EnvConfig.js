/**
 * AvnoraMobile Core - Multi-Environment Config (dev / staging / production)
 */
export const EnvConfig = {
  _env: 'development',
  _configs: { development: {}, staging: {}, production: {} },

  configure(configs = {}, env = 'development') {
    this._configs = { ...this._configs, ...configs };
    this._env = env;
  },

  setEnv(env) {
    this._env = env;
  },

  getEnv() {
    return this._env;
  },

  get(key, fallback = null) {
    const active = this._configs[this._env] || {};
    return key in active ? active[key] : fallback;
  },
};
