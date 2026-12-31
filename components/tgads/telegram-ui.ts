/** Telegram's dark-theme colours, used across the TG Ads pages. */
export const TG = {
  bg: "#0e1621",
  panel: "#17212b",
  header: "#242f3d",
  bubbleIn: "#182533",
  bubbleOut: "#2b5278",
  accent: "#64b5ef",
  brand: "#2AABEE",
  muted: "#708499",
} as const;

export const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";

/**
 * Telegram-style chat wallpaper: faint paper planes and stars on a tile.
 * Use as `style={{ backgroundImage: TG_WALLPAPER }}`.
 */
const plane =
  '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>';
const star = '<path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7-6.3-3.9-6.3 3.9 1.7-7L2 9.5l7.1-.6z"/>';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160" fill="none" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(14 18) rotate(-12 12 12)">${plane}</g><g transform="translate(96 62) rotate(18 12 12) scale(1.3)">${plane}</g><g transform="translate(40 108) scale(0.8)">${star}</g><g transform="translate(118 14) scale(0.6)">${star}</g><circle cx="78" cy="30" r="3"/><circle cx="20" cy="74" r="2"/><circle cx="138" cy="128" r="2.5"/></svg>`;
export const TG_WALLPAPER = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
