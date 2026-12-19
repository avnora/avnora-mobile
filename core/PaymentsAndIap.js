/**
 * AvnoraMobile Core - In-App Purchases & Mobile Wallet (StoreKit / Play Billing / Apple Pay / Google Pay)
 */
import { Bridge } from './Bridge.js';

export const InAppPurchase = {
  getProducts: (productIds = []) => Bridge.invoke('InAppPurchase', 'getProducts', { productIds }),
  purchase: (productId) => Bridge.invoke('InAppPurchase', 'purchase', { productId }),
  restorePurchases: () => Bridge.invoke('InAppPurchase', 'restorePurchases'),
};

export const Wallet = {
  isAvailable: () => Bridge.isNative() ? Bridge.invoke('Wallet', 'isAvailable') : Promise.resolve({ available: false }),
  pay: (paymentRequest) => Bridge.invoke('Wallet', 'pay', paymentRequest),
};
