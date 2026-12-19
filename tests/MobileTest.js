import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { Application } from '../core/Application.js';
import { Bridge } from '../core/Bridge.js';
import { addPlatform, syncWebAssets } from '../core/Sync.js';
import {
  Haptics, Clipboard, Network, Filesystem, Battery, Dialog, Toast, Browser,
  StatusBar, SplashScreen, Keyboard, Geolocation, Share, Camera, ScreenOrientation,
  Push, AppUpdate, DeepLink, Auth, Cache, OfflineQueue, Logger, Analytics, FeatureFlags, I18n, Security,
  createState, Validator, Theme, Lifecycle, BackHandler, Badge,
  validateConfig, generateManifest, generateServiceWorker,
  NativeUI, NativeThread, MobileDb, SecureVault, startLiveServer, SyncEngine, AppLauncher,
  Media, BarcodeScanner, Sensors, BackgroundTasks,
  InAppPurchase, Wallet, CrashReporter, PerfMonitor,
  RealtimeClient, AssetCache, BiometricGuard, EnvConfig, testScreen,
  AvnoraClient, AppPermissions, OtaUpdate, runReleaseCheck,
  MobileComponents, Gestures, A11y, DevTools, createPersistedState,
} from '../core/index.js';
import { registerRoutes } from '../routes/mobile.js';

test('Application boots and Router navigates with named routes and middleware', async () => {
  const app = new Application({ appName: 'TestMobile' });
  const boot = await app.boot();
  assert.equal(boot.ok, true);

  let mwRan = false;
  app.router.use(async (_ctx, next) => {
    mwRan = true;
    return next();
  });
  registerRoutes(app.router);

  assert.equal(app.router.route('home'), '/');
  const view = await app.router.navigate('/');
  assert.equal(mwRan, true);
  assert.equal(view.title, 'AvnoraMobile');
});

test('Store, Event, and Plugins work inside core', async () => {
  const app = new Application();
  await app.store.set('theme', 'dark');
  assert.equal(await app.store.get('theme'), 'dark');

  let fired = 0;
  app.events.listen('ping', () => { fired++; });
  app.events.dispatch('ping');
  assert.equal(fired, 1);

  app.plugins.register('Haptics', { impact: () => true });
  assert.deepEqual(app.plugins.list(), ['Haptics']);
});

test('Sync scaffolds Android and iOS shells and syncs dist', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoramobile-sync-'));
  try {
    fs.mkdirSync(path.join(tmp, 'dist'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'dist', 'index.html'), '<h1>AvnoraMobile</h1>');
    const cfg = { appName: 'DemoMobile', appId: 'com.avnora.demo', webDir: 'dist' };

    addPlatform(tmp, 'android', cfg);
    addPlatform(tmp, 'ios', cfg);
    const synced = syncWebAssets(tmp, cfg);

    assert.deepEqual(synced, ['android', 'ios']);
    assert.ok(fs.existsSync(path.join(tmp, 'android', 'app', 'src', 'main', 'assets', 'public', 'index.html')));
    assert.ok(fs.existsSync(path.join(tmp, 'ios', 'App', 'public', 'index.html')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('16 built-in plugins and app services work', async () => {
  assert.equal(await Haptics.impact('light'), true);
  await Clipboard.write('avnora-clip');
  assert.equal(await Clipboard.read(), 'avnora-clip');
  assert.equal(await Network.isOnline(), true);

  await Filesystem.writeFile('note.txt', 'hello');
  assert.equal(await Filesystem.exists('note.txt'), true);
  assert.equal(await Filesystem.readFile('note.txt'), 'hello');
  assert.equal(await Filesystem.deleteFile('note.txt'), true);

  await Auth.setToken('tok_123');
  assert.equal(await Auth.isAuthenticated(), true);
  await Auth.logout();
  assert.equal(await Auth.isAuthenticated(), false);

  const parsed = DeepLink.handle('avnora://app/orders/42?tab=items');
  assert.equal(parsed.path, '/orders/42');
  assert.equal(parsed.query.tab, 'items');

  const upd = await AppUpdate.checkForUpdate('1.1.0');
  assert.equal(upd.updateAvailable, true);
  await AppUpdate.applyUpdate('1.1.0');
  assert.equal(AppUpdate.getVersion(), '1.1.0');

  const cached = await Cache.remember('k1', 60, () => 'v1');
  assert.equal(cached, 'v1');
  OfflineQueue.enqueue('syncProfile', { id: 1 });
  let flushed = 0;
  await OfflineQueue.flush(async () => { flushed++; });
  assert.equal(flushed, 1);

  Logger.info('boot');
  assert.equal(Logger.getLogs().length >= 1, true);
  Analytics.screen('Home');
  assert.equal(Analytics.getEvents().length >= 1, true);

  FeatureFlags.enable('darkMode');
  assert.equal(FeatureFlags.active('darkMode'), true);
  I18n.load('en', { hello: 'Hi :name' });
  assert.equal(I18n.t('hello', { name: 'Imran' }), 'Hi Imran');

  const sig = Security.hmacSign('sec', 'msg');
  assert.equal(Security.hmacVerify('sec', 'msg', sig), true);
});

test('State, Validator, Theme, Lifecycle, BackHandler, Badge, and PWA tools work', async () => {
  const store = createState({ count: 0 });
  let seen = 0;
  store.subscribe((s) => { seen = s.count; });
  store.set({ count: 5 });
  assert.equal(seen, 5);

  const v = Validator.validate({ email: 'bad', name: 'A' }, { email: 'required|email', name: 'required|min:3' });
  assert.equal(v.ok, false);
  assert.equal(Object.keys(v.errors).length, 2);

  Theme.setTheme('light');
  assert.equal(Theme.getTheme(), 'light');
  Theme.toggle();
  assert.equal(Theme.getTheme(), 'dark');

  let fg = false;
  Lifecycle.onForeground(() => { fg = true; });
  Lifecycle.trigger('foreground');
  assert.equal(fg, true);

  BackHandler.register(() => true);
  assert.equal(BackHandler.dispatch(), true);
  await Badge.set(3);
  assert.equal(Badge.get(), 3);

  const cfgCheck = validateConfig({ appName: 'AvnoraMobile', appId: 'com.avnora.mobile', webDir: 'dist' });
  assert.equal(cfgCheck.ok, true);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoramobile-pwa-'));
  try {
    const m = generateManifest(tmp, { appName: 'AvnoraMobile', webDir: 'dist' });
    const sw = generateServiceWorker(tmp, { webDir: 'dist' });
    assert.ok(fs.existsSync(m));
    assert.ok(fs.existsSync(sw));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Native Kotlin/Swift bridges and off-thread NativeThread work', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoramobile-native-'));
  try {
    const cfg = { appName: 'NativeApp', appId: 'com.avnora.nativeapp', webDir: 'dist' };
    addPlatform(tmp, 'android', cfg);
    addPlatform(tmp, 'ios', cfg);

    const ktBridge = path.join(tmp, 'android', 'app', 'src', 'main', 'java', 'com', 'avnora', 'nativeapp', 'AvnoraBridge.kt');
    const ktMain = path.join(tmp, 'android', 'app', 'src', 'main', 'java', 'com', 'avnora', 'nativeapp', 'MainActivity.kt');
    const swiftBridge = path.join(tmp, 'ios', 'App', 'AvnoraBridge.swift');
    const swiftVc = path.join(tmp, 'ios', 'App', 'ViewController.swift');

    assert.ok(fs.existsSync(ktBridge));
    assert.match(fs.readFileSync(ktBridge, 'utf8'), /@JavascriptInterface/);
    assert.match(fs.readFileSync(ktMain, 'utf8'), /addJavascriptInterface\(AvnoraBridge\(this\), "AvnoraAndroid"\)/);

    assert.ok(fs.existsSync(swiftBridge));
    assert.match(fs.readFileSync(swiftBridge, 'utf8'), /WKScriptMessageHandler/);
    assert.match(fs.readFileSync(swiftVc, 'utf8'), /name: "avnora"/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  const area = await NativeUI.safeArea();
  assert.equal(area.top, 0);

  const sum = await NativeThread.run((n) => n * 2, 21);
  assert.equal(sum, 42);
});

test('MobileDb query builder works offline', () => {
  MobileDb.clear();
  MobileDb.table('orders').insert({ item: 'Coffee', total: 500 });
  MobileDb.table('orders').insert({ item: 'Tea', total: 200 });

  assert.equal(MobileDb.table('orders').count(), 2);
  const top = MobileDb.table('orders').where('total', 300, '>').first();
  assert.equal(top.item, 'Coffee');

  MobileDb.table('orders').where('item', 'Tea').update({ total: 250 });
  assert.equal(MobileDb.table('orders').where('item', 'Tea').first().total, 250);

  assert.equal(MobileDb.table('orders').where('item', 'Tea').delete(), 1);
  assert.equal(MobileDb.table('orders').count(), 1);
});

test('SecureVault AES-256-GCM and LiveReload server work', async () => {
  SecureVault.set('pin', { code: 4321 }, 'master-secret');
  assert.deepEqual(SecureVault.get('pin', 'master-secret'), { code: 4321 });
  assert.equal(SecureVault.remove('pin'), true);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoramobile-live-'));
  try {
    fs.writeFileSync(path.join(tmp, 'index.html'), '<html><body><h1>Live</h1></body></html>');
    const srv = await new Promise((resolve) => {
      const handle = startLiveServer(tmp, 0, () => resolve(handle));
    });
    srv.close();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('SyncEngine and AppLauncher work', async () => {
  SyncEngine.clear();
  SyncEngine.track('orders', 1, 'insert', { item: 'Book' });
  assert.equal(SyncEngine.pending().length, 1);

  const pushed = await SyncEngine.push('/api/sync', async () => ({ ok: true }));
  assert.equal(pushed.synced, 1);
  assert.equal(SyncEngine.pending().length, 0);

  const caps = AppLauncher.getCapabilities();
  assert.equal(caps.features.offlineDb, true);
  assert.equal(caps.features.secureVault, true);
});

test('Sensors, BarcodeScanner, Media, and BackgroundTasks work', async () => {
  const accel = await Sensors.getAccelerometer();
  assert.equal(accel.z, 9.81);
  const scanRes = await BarcodeScanner.scan();
  assert.equal(scanRes.ok, true);
  const rec = await Media.recordAudio();
  assert.equal(rec.ok, true);

  BackgroundTasks.clear();
  BackgroundTasks.register('sync', () => 'synced_ok');
  assert.deepEqual(BackgroundTasks.list(), ['sync']);
  assert.equal(await BackgroundTasks.run('sync'), 'synced_ok');
});

test('InAppPurchase, Wallet, CrashReporter, and PerfMonitor work', async () => {
  const prods = await InAppPurchase.getProducts(['pro_monthly']);
  assert.equal(prods.ok, true);
  const w = await Wallet.isAvailable();
  assert.equal(w.available, false);

  CrashReporter.clear();
  const rep = CrashReporter.capture(new Error('Test crash'), { screen: 'Home' });
  assert.equal(rep.message, 'Test crash');
  assert.equal(CrashReporter.getReports().length, 1);

  PerfMonitor.clear();
  const m = await PerfMonitor.measure('renderHome', () => 42);
  assert.equal(m.result, 42);
  assert.equal(PerfMonitor.getMetrics().length, 1);
});

test('RealtimeClient, AssetCache, and BiometricGuard work', async () => {
  const rt = new RealtimeClient();
  let received = null;
  rt.subscribe('orders', (msg) => { received = msg; });
  rt.emitLocal('orders', 'created', { id: 99 });
  assert.deepEqual(received, { event: 'created', payload: { id: 99 } });

  AssetCache.clear();
  const count = await AssetCache.prefetch(['/logo.svg', '/hero.png']);
  assert.equal(count, 2);
  assert.equal(AssetCache.has('/logo.svg'), true);

  const unlocked = await BiometricGuard.protect('Confirm payment', () => 'paid');
  assert.equal(unlocked, 'paid');
});

test('EnvConfig and testScreen work', async () => {
  EnvConfig.configure({
    development: { apiUrl: 'http://localhost:7272' },
    production: { apiUrl: 'https://api.avnora.dev' },
  }, 'development');
  assert.equal(EnvConfig.get('apiUrl'), 'http://localhost:7272');
  EnvConfig.setEnv('production');
  assert.equal(EnvConfig.get('apiUrl'), 'https://api.avnora.dev');

  const app = new Application();
  registerRoutes(app.router);
  await testScreen(app.router, '/', { title: 'AvnoraMobile', current: '/' });
});

test('AvnoraClient and AppPermissions work', async () => {
  AvnoraClient.connect('http://localhost:7272');
  let capturedHeader = null;
  const res = await AvnoraClient.mutate('POST', '/api/orders', { item: 'Pro' }, async (_m, _u, _b, hdrs) => {
    capturedHeader = hdrs['Idempotency-Key'];
    return { ok: true, status: 201 };
  });
  assert.equal(res.ok, true);
  assert.ok(capturedHeader && capturedHeader.length > 10);

  const perms = await AppPermissions.ensure(['camera', 'location']);
  assert.equal(perms.allGranted, true);
});

test('OtaUpdate and runReleaseCheck work', async () => {
  const bundle = 'console.log("v2")';
  const sha = (await import('node:crypto')).createHash('sha256').update(bundle).digest('hex');
  assert.equal(OtaUpdate.verifyBundleChecksum(bundle, sha), true);
  assert.equal(OtaUpdate.verifyBundleChecksum(bundle, 'bad'), false);

  const check = await OtaUpdate.checkManifest({ version: '1.2.0', bundleUrl: 'https://cdn.avnora.dev/b.js', sha256: sha }, '1.0.0');
  assert.equal(check.updateAvailable, true);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoramobile-rel-'));
  try {
    const rep = runReleaseCheck(tmp, { appName: 'App', appId: 'com.avnora.app', webDir: 'dist' });
    assert.equal(rep.total, 6);
    assert.equal(rep.passed, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('MobileComponents, Gestures, and A11y work', () => {
  assert.match(MobileComponents.button('Pay Now'), /nx-btn-primary/);
  assert.match(MobileComponents.card('Balance', '$100'), /nx-card/);
  assert.match(MobileComponents.navbar('Home'), /nx-navbar/);

  assert.equal(Gestures.detectSwipe(0, 0, 80, 5), 'right');
  assert.equal(Gestures.detectSwipe(0, 0, 5, -90), 'up');
  assert.equal(Gestures.detectSwipe(0, 0, 5, 5), null);

  A11y.announce('Payment succeeded');
  assert.equal(A11y.getAnnouncements().length, 1);
});

test('DevTools snapshot and createPersistedState work', async () => {
  const app = new Application();
  registerRoutes(app.router);
  await app.router.navigate('/');
  const snap = DevTools.snapshot(app);
  assert.equal(snap.route, '/');
  assert.ok(Array.isArray(snap.history));

  const state = await createPersistedState('user_prefs', { dark: true });
  await state.set({ lang: 'en' });
  const reloaded = await createPersistedState('user_prefs', { dark: false });
  assert.equal(reloaded.get().dark, true);
  assert.equal(reloaded.get().lang, 'en');
});

test('Battery plugin returns level and charging state', async () => {
  assert.equal(await Battery.getLevel(), 1.0);
  assert.equal(await Battery.isCharging(), false);
});

test('Dialog alert, confirm, and prompt invoke bridge', async () => {
  assert.equal((await Dialog.alert('Hi', 'Msg')).ok, true);
  assert.equal((await Dialog.confirm('Sure?', 'Yes')).ok, true);
  assert.equal((await Dialog.prompt('Name', 'Enter')).ok, true);
});

test('Toast and Browser plugins invoke bridge', async () => {
  assert.equal((await Toast.show('Saved!')).ok, true);
  assert.equal((await Browser.open('https://avnora.dev')).ok, true);
  assert.equal((await Browser.close()).ok, true);
});

test('StatusBar, SplashScreen, and Keyboard plugins work', async () => {
  assert.equal((await StatusBar.setStyle('dark')).ok, true);
  assert.equal((await StatusBar.setColor('#0B0D0E')).ok, true);
  assert.equal((await SplashScreen.hide()).ok, true);
  assert.equal((await Keyboard.hide()).ok, true);
});

test('ScreenOrientation lock updates current orientation', async () => {
  await ScreenOrientation.lock('landscape');
  assert.equal(ScreenOrientation.get(), 'landscape');
  assert.equal((await ScreenOrientation.unlock()).ok, true);
});

test('Geolocation and Share plugins invoke bridge', async () => {
  assert.equal((await Geolocation.getCurrentPosition()).ok, true);
  assert.equal((await Share.share({ text: 'Check AvnoraMobile' })).ok, true);
});

test('Camera takePhoto and pickImage invoke bridge', async () => {
  assert.equal((await Camera.takePhoto({ quality: 90 })).ok, true);
  assert.equal((await Camera.pickImage()).ok, true);
});

test('Router back navigates through multi-screen history stack', async () => {
  const app = new Application();
  app.router.screen('/', () => 'home');
  app.router.screen('/profile', () => 'profile');
  await app.router.navigate('/');
  await app.router.navigate('/profile');
  assert.equal(app.router.current, '/profile');
  assert.equal(app.router.back(), '/');
});

test('MobileDb orderBy DESC and limit work', () => {
  MobileDb.clear();
  MobileDb.table('scores').insert({ pts: 10 });
  MobileDb.table('scores').insert({ pts: 50 });
  MobileDb.table('scores').insert({ pts: 30 });
  const top2 = MobileDb.table('scores').orderBy('pts', 'DESC').limit(2).get();
  assert.equal(top2.length, 2);
  assert.equal(top2[0].pts, 50);
});

test('Cache put, get, forget, and clear work', () => {
  Cache.clear();
  Cache.put('a', 123, 60);
  assert.equal(Cache.get('a'), 123);
  Cache.forget('a');
  assert.equal(Cache.get('a', null), null);
});

test('Bridge detects non-native Node/Web environment', () => {
  assert.equal(Bridge.getPlatform(), 'node');
  assert.equal(Bridge.isNative(), false);
});

test('Push scheduleLocal and cancelAll invoke bridge', async () => {
  assert.equal((await Push.scheduleLocal('Order', 'Shipped', 5)).ok, true);
  assert.equal((await Push.cancelAll()).ok, true);
});

test('AvnoraMobile CLI config:check and route:list execute cleanly', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const chk = spawnSync('node', ['avnora', 'config:check'], { cwd: root, encoding: 'utf8' });
  assert.equal(chk.status, 0);
  const rl = spawnSync('node', ['avnora', 'route:list'], { cwd: root, encoding: 'utf8' });
  assert.equal(rl.status, 0);
});
