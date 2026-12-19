/**
 * AvnoraMobile Core - Application Kernel
 */
import { Router } from './Router.js';
import { Bridge } from './Bridge.js';
import { Event } from './Event.js';
import { Store } from './Store.js';
import { Device } from './Device.js';
import { Plugins } from './Plugins.js';

export class Application {
  static app = null;

  constructor(config = {}) {
    this.config = config;
    this.router = new Router();
    this.bridge = Bridge;
    this.events = Event;
    this.store = Store;
    this.device = Device;
    this.plugins = Plugins;
    Application.app = this;
  }

  async boot() {
    Event.dispatch('app:booting', { config: this.config });
    const info = await Device.getInfo();
    Event.dispatch('app:booted', { platform: info.platform });
    return { ok: true, platform: info.platform, appName: this.config.appName || 'AvnoraMobile' };
  }
}
