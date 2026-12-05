import { PALETTE } from './palette';

export const SPRITE_PALETTE: Record<string, string> = {
  H: PALETTE.hair,
  B: PALETTE.cloakLight,
  S: PALETTE.skin,
  E: PALETTE.swordCyan,
  A: PALETTE.armorLight,
  a: PALETTE.armorMid,
  d: PALETTE.armorDark,
  r: '#161b22', // Shaded rear leg/arm for authentic run depth
  R: '#475569', // Shaded rear boot
  C: PALETTE.cloakLight,
  c: PALETTE.cloakMid,
  k: PALETTE.cloakDark,
  G: PALETTE.swordGold,
  g: PALETTE.swordHilt,
  W: PALETTE.swordCore,
  L: PALETTE.swordCyan,
  b: PALETTE.swordGlow,
  Y: '#fbbf24',
  P: PALETTE.swordGold,
  p: PALETTE.swordGlow,
};

export const KNIGHT_SPRITE_PALETTE: Record<string, string> = {
  H: '#cbd5e1', // Steel greathelm crown
  B: '#94a3b8', // Steel helmet brow plate
  S: '#475569', // Iron cheekguard / gauntlets
  V: '#090d14', // Dark iron T-visor slit
  E: '#7dd3fc', // Glowing cyan knight eye slit
  A: '#e2e8f0', // Bright polished steel plate
  a: '#94a3b8', // Mid steel plate
  d: '#475569', // Shaded steel greaves / cuisses
  r: '#1e293b', // Deep shaded rear steel leg/arm
  R: '#64748b', // Shaded rear steel sabaton
  m: '#64748b', // Chainmail weave bright ring
  M: '#1e293b', // Chainmail weave dark link
  C: '#dc2626', // Crimson knight plume & mantle highlight
  c: '#991b1b', // Crimson knight surcoat & cape
  k: '#450a0a', // Deep shadow crimson cape
  G: '#fde047', // Gilded gold armor trim & rivets
  g: '#d97706', // Bronze/gold hilt
  W: PALETTE.swordCore,
  L: PALETTE.swordCyan,
  b: PALETTE.swordGlow,
  Y: '#fbbf24',
  P: '#fde047', // Gilded knight shield rim
  p: '#38bdf8', // Radiant relic shield face
};

// Every frame is 48 cols wide x 24 rows tall (scale=2 -> 96x48px, hero body = 38px tall, feet at bottom row)
export const SPRITE_ANCHOR_X = 16;
export const SPRITE_COLS = 48;
export const SPRITE_ROWS = 24;
