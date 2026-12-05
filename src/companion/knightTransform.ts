import type { CharacterStyle } from './types';
import { KNIGHT_SPRITE_PALETTE, SPRITE_PALETTE } from './palettes';

const knightSpriteCache = new WeakMap<string[], string[]>();

/**
 * Converts a 48x24 pixel sprite frame into a Steel Plate & Chainmail Knight
 * while preserving every animation silhouette, limb motion, and sword swing.
 */
export function transformGridToKnight(grid: string[]): string[] {
  const cached = knightSpriteCache.get(grid);
  if (cached) return cached;

  const h = grid.length;
  const w = grid[0]?.length ?? 48;
  const chars: string[][] = grid.map((r) => r.split(''));

  // 1. Transform hair/headband/face into Steel Greathelm + Iron T-Visor + Chainmail weave
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const ch = chars[r][c];
      if (ch === 'H') {
        const above = r > 0 ? grid[r - 1][c] : '.';
        chars[r][c] = above === '.' ? 'A' : 'H';
      } else if (ch === 'B') {
        const right = c < w - 1 ? grid[r][c + 1] : '.';
        chars[r][c] = right === '.' ? 'G' : 'B';
      } else if (ch === 'S') {
        const left = c > 0 ? grid[r][c - 1] : '.';
        const right = c < w - 1 ? grid[r][c + 1] : '.';
        const up = r > 0 ? grid[r - 1][c] : '.';
        if (left === 'E' || right === 'E' || up === 'E') {
          chars[r][c] = 'V';
        } else {
          chars[r][c] = 'a';
        }
      } else if (ch === 'd') {
        if (r >= 8 && r <= 19) {
          chars[r][c] = (r + c) % 2 === 0 ? 'm' : 'M';
        }
      } else if (ch === 'a') {
        if (r >= 11 && r <= 16 && (r + c) % 3 === 0) {
          chars[r][c] = 'm';
        }
      }
    }
  }

  // 2. Crown top of helmet with crimson knight plume + gilded shoulder trim
  for (let r = 1; r < h - 1; r++) {
    for (let c = 2; c < w - 2; c++) {
      if (
        (grid[r][c] === 'H' || grid[r][c] === 'B') &&
        grid[r - 1][c] === '.' &&
        (grid[r][c + 1] === 'H' || grid[r][c - 1] === 'H')
      ) {
        chars[r - 1][c] = c % 2 === 0 ? 'C' : 'c';
        if (c > 2 && chars[r - 1][c - 1] === '.') {
          chars[r - 1][c - 1] = 'c';
        }
      }

      if (grid[r][c] === 'A' && r >= 9 && r <= 16) {
        const up = grid[r - 1][c];
        const right = grid[r][c + 1];
        if ((up === '.' || up === 'S') && right === 'A') {
          chars[r][c] = 'G';
        }
      }
    }
  }

  const out = chars.map((row) => row.join(''));
  knightSpriteCache.set(grid, out);
  return out;
}

export function getSpriteForStyle(grid: string[], style: CharacterStyle): string[] {
  return style === 'knight' ? transformGridToKnight(grid) : grid;
}

export function getPaletteForStyle(style: CharacterStyle): Record<string, string> {
  return style === 'knight' ? KNIGHT_SPRITE_PALETTE : SPRITE_PALETTE;
}
