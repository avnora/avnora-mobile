/**
 * AvnoraMobile Core - Media, Barcode/QR Scanner & Device Motion Sensors
 */
import { Bridge } from './Bridge.js';

export const Media = {
  recordAudio: (opts = {}) => Bridge.invoke('Media', 'recordAudio', opts),
  stopAudio: () => Bridge.invoke('Media', 'stopAudio'),
  pickFile: (accept = '*/*') => Bridge.invoke('Media', 'pickFile', { accept }),
};

export const BarcodeScanner = {
  scan: (formats = ['qr', 'ean13', 'code128']) => Bridge.invoke('BarcodeScanner', 'scan', { formats }),
};

export const Sensors = {
  getAccelerometer: () => Bridge.isNative() ? Bridge.invoke('Sensors', 'accelerometer') : Promise.resolve({ x: 0, y: 0, z: 9.81 }),
  getGyroscope: () => Bridge.isNative() ? Bridge.invoke('Sensors', 'gyroscope') : Promise.resolve({ x: 0, y: 0, z: 0 }),
};
