/**
 * AvnoraMobile Core - Store Release Pre-Flight Audit (mirrors AvnoraPHP security:audit)
 */
import fs from 'node:fs';
import path from 'node:path';
import { validateConfig } from './BuildAndDoctor.js';

export function runReleaseCheck(projectRoot, config) {
  const cfgOk = validateConfig(config).ok;
  const distDir = path.resolve(projectRoot, config.webDir || 'dist');

  const checks = [
    ['1. Valid avnora.config.json', cfgOk],
    ['2. Web entry (dist/index.html)', fs.existsSync(path.join(distDir, 'index.html'))],
    ['3. PWA Manifest (manifest.webmanifest)', fs.existsSync(path.join(distDir, 'manifest.webmanifest'))],
    ['4. Offline Service Worker (sw.js)', fs.existsSync(path.join(distDir, 'sw.js'))],
    ['5. Splash/Icon config (resources/splash.json)', fs.existsSync(path.join(projectRoot, 'resources', 'splash.json'))],
    ['6. Native Platform Shell (android or ios)', fs.existsSync(path.join(projectRoot, 'android')) || fs.existsSync(path.join(projectRoot, 'ios'))],
  ];

  const passed = checks.filter(([, ok]) => ok).length;
  return { checks, passed, total: checks.length, ready: passed === checks.length };
}
