/** Small DOM helpers shared by every component. */
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape text before it is placed into an innerHTML template. Every dataset value goes through this. */
export const esc = value => String(value).replace(/[&<>"']/g, c => ESCAPES[c]);

/** Resolve a file in /public (workers, optional Earth photo) for any Vite `base`. */
export const assetUrl = path => `${import.meta.env?.BASE_URL ?? '/'}${path}`;
