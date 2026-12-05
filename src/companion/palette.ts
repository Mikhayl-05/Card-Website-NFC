export const PALETTE = {
  // Sky & deep forest atmosphere
  skyTop: '#060c0f',
  skyMid: '#0d1b1e',
  skyGlow: '#1b352f',
  sunCore: '#fff3b8',
  sunMid: '#ffd166',
  sunWarm: '#e89b3c',

  // Ancient forest foliage & bark
  treeFar: '#0c191a',
  treeMid: '#132523',
  treeBarkDark: '#101417',
  treeBarkMid: '#1f2326',
  treeBarkLight: '#333432',
  treeMoss: '#2d4f38',
  treeMossBright: '#4d7c4a',
  canopyDark: '#0b1815',
  canopyMid: '#183226',
  canopyLit: '#2c5437',
  canopySunTip: '#638c45',

  // Ground & stones
  groundDeep: '#090e0d',
  groundMid: '#141f1b',
  mossLight: '#3b643d',
  stoneDark: '#1c2126',
  stoneMid: '#2e353b',
  stoneLit: '#4e585f',

  // Mist
  mistCool: '#8fb5ae',
  mistWarm: '#e6c88a',
  mistFire: '#f97316',

  // Swordsman
  cloakDark: '#4a1118',
  cloakMid: '#7c1d26',
  cloakLight: '#b32d38',
  armorDark: '#1a202c',
  armorMid: '#334155',
  armorLight: '#64748b',
  skin: '#d9a987',
  hair: '#1e1b24',

  // Relic sword
  swordCore: '#ffffff',
  swordCyan: '#7dd3fc',
  swordGlow: '#38bdf8',
  swordGold: '#fde047',
  swordHilt: '#d97706',

  // Hell Dragon
  dragonShadow: '#0c080c',
  dragonDark: '#1b1118',
  dragonScale: '#2d1c24',
  dragonHighlight: '#472c36',
  dragonHorn: '#140e12',
  dragonHornTip: '#5c3c42',
  magmaCore: '#fff6b3',
  magmaBright: '#ffb703',
  magmaOrange: '#fb5607',
  magmaRed: '#b91c1c',
  wingMembrane: '#241115',
  wingVein: '#ea580c',
} as const;

/**
 * Draws a crisp pixel sprite from a compact ASCII character map.
 */
export function drawSpriteMap(
  ctx: CanvasRenderingContext2D,
  grid: string[],
  colorMap: Record<string, string>,
  originX: number,
  originY: number,
  scale = 1,
  flipX = false
): void {
  if (!grid || grid.length === 0) return;
  const ox = Math.round(originX);
  const oy = Math.round(originY);
  const rows = grid.length;
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    const cols = row.length;
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const col = colorMap[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      const drawCol = flipX ? cols - 1 - c : c;
      ctx.fillRect(ox + drawCol * scale, oy + r * scale, scale, scale);
    }
  }
}
