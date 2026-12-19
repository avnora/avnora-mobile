import { HomeScreen } from '../app/screens/HomeScreen.js';

export function registerRoutes(router) {
  router.screen('/', () => new HomeScreen().render(), { name: 'home' });
}
