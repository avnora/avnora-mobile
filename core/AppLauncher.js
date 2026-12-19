/**
 * AvnoraMobile Core - Cross-Target Capability Detector (Android, iOS, Web, Desktop)
 */
import { Bridge } from './Bridge.js';

export const AppLauncher = {
  getCapabilities() {
    const platform = Bridge.getPlatform();
    const isNative = Bridge.isNative();
    return {
      platform,
      isNative,
      desktop: typeof process !== 'undefined' ? process.platform : null,
      features: {
        offlineDb: true,
        secureVault: true,
        haptics: isNative || (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'),
        biometrics: isNative,
        push: isNative,
        liveReload: !isNative,
      },
    };
  },
};
