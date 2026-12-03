/**
 * Canonical color data — the single source of truth for colors in the design
 * system.
 *
 * Consumed by:
 * - `constants/colors.ts` (runtime `Color` map + types), and
 * - `scripts/generate-colors.js` (generates `styles/shared/colorable.css`),
 *   which transpiles this file with esbuild since it can't import TS directly.
 *
 * Keep it dependency-free so it stays trivially transpilable.
 */

/** The raw color palette (each has a full `--color-<name>-*` scale). */
export const paletteColors = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
  'white',
  'gray',
  'black',
  'slate',
] as const;

/**
 * Palette colors that are neutral rather than tinted. A component in one of
 * these colors keeps the usual UI colors for what's in it (links, controls,
 * text) instead of taking on its own color, as tinted colors do. Black's
 * contents are themed dark instead.
 */
export const neutralColors = ['white', 'gray', 'slate', 'black'] as const;

/**
 * Palette colors too bright to carry white text at AA without turning brown.
 * Their light-theme solid is a pale stop with dark text instead.
 */
export const brightColors = ['amber', 'yellow', 'lime'] as const;

/**
 * Scales whose 500 and 600 stops are too light for white text when mixed, so
 * their light-theme solid takes the 600 stop alone.
 */
export const deepColors = ['success'] as const;

/**
 * Semantic meaning → the scale it takes its colors from. Success, info and
 * danger have scales of their own, built from the status key colors, so they
 * match the live, pending and expired dots.
 */
export const semanticColors = {
  neutral: 'slate',
  accent: 'blue',
  info: 'info',
  success: 'success',
  warning: 'yellow',
  danger: 'danger',
} as const;
