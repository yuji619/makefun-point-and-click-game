// inventory.js — the keeper's pockets: add, remove, has, and the strip's DOM rendering.
// The strip is plain DOM under the canvas so it stays crisp at any window size.

import { ITEMS } from './config.js';

export class Inventory {
  constructor() {
    this.items = [];
    this.selected = null; // selected item id, or null
  }

  add(id) {
    if (!this.items.includes(id)) this.items.push(id);
  }

  has(id) {
    return this.items.includes(id);
  }

  remove(id) {
    this.items = this.items.filter((x) => x !== id);
    if (this.selected === id) this.selected = null;
  }

  select(id) {
    this.selected = this.selected === id ? null : id;
  }

  clearSelection() {
    this.selected = null;
  }
}

// Draw one inventory slot as inline SVG art (no image files, no network).
export function itemIcon(id, size = 44) {
  const s = size;
  const wrap = (inner) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 64 64" role="img" aria-label="${ITEMS[id].name}">${inner}</svg>`;
  if (id === 'oil') {
    return wrap(`<rect x="20" y="22" width="26" height="30" rx="5" fill="#8a5a2b" stroke="#5a3a1a" stroke-width="2"/>
      <rect x="26" y="12" width="10" height="12" rx="2" fill="#6b4423" stroke="#5a3a1a" stroke-width="2"/>
      <path d="M36 16 Q50 14 52 24 L46 26 Q44 18 36 20 Z" fill="#c9a227"/>
      <text x="33" y="42" font-size="16" text-anchor="middle" fill="#ffe9a8" font-family="serif">油</text>`);
  }
  if (id === 'matches') {
    return wrap(`<rect x="14" y="24" width="36" height="20" rx="3" fill="#b3402e" stroke="#7e2418" stroke-width="2"/>
      <rect x="14" y="24" width="36" height="8" rx="3" fill="#e8dcc8"/>
      <line x1="22" y1="38" x2="22" y2="30" stroke="#f5e6c8" stroke-width="3" stroke-linecap="round"/>
      <line x1="32" y1="38" x2="32" y2="30" stroke="#f5e6c8" stroke-width="3" stroke-linecap="round"/>
      <line x1="42" y1="38" x2="42" y2="30" stroke="#f5e6c8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="22" cy="29" r="2.4" fill="#ff9a3c"/><circle cx="32" cy="29" r="2.4" fill="#ff9a3c"/><circle cx="42" cy="29" r="2.4" fill="#ff9a3c"/>`);
  }
  if (id === 'key') {
    return wrap(`<circle cx="24" cy="30" r="10" fill="none" stroke="#c9a227" stroke-width="5"/>
      <line x1="33" y1="30" x2="52" y2="30" stroke="#c9a227" stroke-width="5" stroke-linecap="round"/>
      <line x1="46" y1="30" x2="46" y2="40" stroke="#c9a227" stroke-width="4" stroke-linecap="round"/>
      <line x1="52" y1="30" x2="52" y2="38" stroke="#c9a227" stroke-width="4" stroke-linecap="round"/>`);
  }
  if (id === 'cloth') {
    return wrap(`<path d="M14 18 Q32 12 50 18 L48 46 Q32 52 16 46 Z" fill="#dfe8f0" stroke="#9fb2c8" stroke-width="2"/>
      <path d="M18 26 Q32 22 46 26 M18 34 Q32 30 46 34 M18 42 Q32 38 46 42" stroke="#9fb2c8" stroke-width="1.6" fill="none"/>`);
  }
  return wrap('');
}
