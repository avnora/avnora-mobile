/**
 * AvnoraMobile Core - Build, PWA Manifest/SW, Config Validator & Environment Doctor
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function probe(cmd) {
  const res = spawnSync(cmd, { encoding: 'utf8', shell: true });
  return res.status === 0 ? (res.stdout || res.stderr || '').trim().split(/\r?\n/)[0] : null;
}

export function checkEnvironment() {
  return [
    { tool: 'Node.js', ok: true, version: process.version },
    { tool: 'Java (Android)', ok: Boolean(probe('java -version')), version: probe('java -version') || 'missing' },
    { tool: 'ADB (Android)', ok: Boolean(probe('adb version')), version: probe('adb version') || 'missing' },
    { tool: 'Gradle', ok: Boolean(probe('gradle -v')), version: probe('gradle -v') || 'missing' },
    { tool: 'Xcode (iOS)', ok: Boolean(probe('xcodebuild -version')), version: probe('xcodebuild -version') || 'missing' },
  ];
}

export function validateConfig(cfg) {
  const errors = [];
  if (!cfg.appName) errors.push('Missing appName');
  if (!cfg.appId || !/^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(cfg.appId)) errors.push('Invalid reverse-domain appId (e.g. com.avnora.mobile)');
  if (!cfg.webDir) errors.push('Missing webDir');
  return { ok: errors.length === 0, errors };
}

export function generateManifest(projectRoot, cfg) {
  const distDir = path.resolve(projectRoot, cfg.webDir || 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  const manifest = {
    name: cfg.appName || 'AvnoraMobile',
    short_name: cfg.appName || 'AvnoraMobile',
    start_url: '/',
    display: 'standalone',
    background_color: '#0B0D0E',
    theme_color: '#EF6505',
  };
  const out = path.join(distDir, 'manifest.webmanifest');
  fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return out;
}

export function generateServiceWorker(projectRoot, cfg) {
  const distDir = path.resolve(projectRoot, cfg.webDir || 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  const sw = `const CACHE = 'avnora-mobile-v1';\nself.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/','/index.html']))));\nself.addEventListener('fetch', (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));\n`;
  const out = path.join(distDir, 'sw.js');
  fs.writeFileSync(out, sw, 'utf8');
  return out;
}

export function cleanPlatforms(projectRoot) {
  let removed = 0;
  for (const dir of ['android', 'ios']) {
    const p = path.join(projectRoot, dir);
    if (fs.existsSync(p)) {
      fs.rmSync(p, { recursive: true, force: true });
      removed++;
    }
  }
  return removed;
}
