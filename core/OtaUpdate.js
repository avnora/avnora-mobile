/**
 * AvnoraMobile Core - Over-The-Air (OTA) Bundle Updater with SHA-256 Integrity Check
 */
import crypto from 'node:crypto';

export const OtaUpdate = {
  verifyBundleChecksum(bundleContent, expectedSha256) {
    const actual = crypto.createHash('sha256').update(bundleContent).digest('hex');
    return actual === expectedSha256;
  },

  async checkManifest(manifest, currentVersion) {
    const latest = manifest?.version || currentVersion;
    return {
      currentVersion,
      latestVersion: latest,
      updateAvailable: latest !== currentVersion,
      bundleUrl: manifest?.bundleUrl || null,
      sha256: manifest?.sha256 || null,
    };
  },
};
