/**
 * AvnoraMobile Core - Cross-Platform Mobile UI Primitives, Gesture Recognizer & Accessibility
 */
export const MobileComponents = {
  button(label, variant = 'primary') {
    const bg = variant === 'primary' ? '#EF6505' : '#16181A';
    const fg = variant === 'primary' ? '#101214' : '#F3F5F6';
    return `<button class="nx-btn nx-btn-${variant}" style="background:${bg};color:${fg};border:1px solid #2B2E31;border-radius:10px;padding:12px 18px;font-weight:600;">${label}</button>`;
  },

  card(title, body) {
    return `<div class="nx-card" style="background:#16181A;border:1px solid #2B2E31;border-radius:14px;padding:16px;"><h3 style="margin:0 0 6px;color:#F3F5F6;">${title}</h3><p style="margin:0;color:#B3B8BC;">${body}</p></div>`;
  },

  navbar(title, leftAction = '', rightAction = '') {
    return `<header class="nx-navbar" style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#0B0D0E;border-bottom:1px solid #2B2E31;"><span>${leftAction}</span><strong style="color:#F3F5F6;">${title}</strong><span>${rightAction}</span></header>`;
  },
};

export const Gestures = {
  detectSwipe(startX, startY, endX, endY, threshold = 30) {
    const dx = endX - startX;
    const dy = endY - startY;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return null;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
    return dy > 0 ? 'down' : 'up';
  },
};

export const A11y = {
  _announcements: [],
  announce(message, politeness = 'polite') {
    this._announcements.push({ message, politeness, ts: Date.now() });
    return true;
  },
  getAnnouncements() {
    return [...this._announcements];
  },
};
