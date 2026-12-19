/**
 * AvnoraMobile Core - Screen Router & Navigation Pipeline (mirrors AvnoraPHP Router)
 */
export class Router {
  constructor() {
    this.routes = [];
    this.namedRoutes = new Map();
    this.globalMiddleware = [];
    this.history = [];
    this.current = null;
  }

  use(middleware) {
    this.globalMiddleware.push(middleware);
    return this;
  }

  screen(path, handler, options = {}) {
    const entry = {
      path,
      handler,
      middleware: options.middleware || [],
      name: options.name || null,
    };
    this.routes.push(entry);
    if (entry.name) {
      this.namedRoutes.set(entry.name, path);
    }
    return this;
  }

  route(name, params = {}) {
    if (!this.namedRoutes.has(name)) {
      throw new Error(`Route named '${name}' is not defined.`);
    }
    let path = this.namedRoutes.get(name);
    for (const [k, v] of Object.entries(params)) {
      path = path.replace(`{${k}}`, String(v));
    }
    return path;
  }

  async navigate(path, params = {}) {
    const matched = this.routes.find((r) => r.path === path);
    if (!matched) {
      throw new Error(`Screen '${path}' not found.`);
    }

    const stack = [...this.globalMiddleware, ...matched.middleware];
    let idx = 0;
    const next = async () => {
      if (idx < stack.length) {
        const mw = stack[idx++];
        return mw({ path, params }, next);
      }
      this.history.push(path);
      this.current = path;
      return typeof matched.handler === 'function' ? matched.handler({ path, params }) : matched.handler;
    };

    return next();
  }

  back() {
    if (this.history.length > 1) {
      this.history.pop();
      this.current = this.history[this.history.length - 1];
    }
    return this.current;
  }

  getRoutes() {
    return this.routes;
  }
}
