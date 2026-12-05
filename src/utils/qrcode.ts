/**
 * Self-contained ISO/IEC 18004 QR Code generator (Byte mode, Versions 1-6, ECC M).
 * Zero external dependencies; outputs a boolean matrix (true = dark module).
 */

interface VersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  ecCodewords: number;
  alignmentCenters: number[];
}

// Error Correction Level M specs for Versions 1..6 (supports up to 106 UTF-8 bytes)
const VERSIONS_M: VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 16, ecCodewords: 10, alignmentCenters: [] },
  { version: 2, size: 25, dataCodewords: 28, ecCodewords: 16, alignmentCenters: [6, 18] },
  { version: 3, size: 29, dataCodewords: 44, ecCodewords: 26, alignmentCenters: [6, 22] },
  { version: 4, size: 33, dataCodewords: 64, ecCodewords: 36, alignmentCenters: [6, 26] },
  { version: 5, size: 37, dataCodewords: 86, ecCodewords: 48, alignmentCenters: [6, 30] },
  { version: 6, size: 41, dataCodewords: 108, ecCodewords: 64, alignmentCenters: [6, 34] },
];

// Version 5..6 use 2 blocks for ECC-M; 1..4 use 1 block.
const BLOCKS_M: Record<number, { count: number; dataPerBlock: number; ecPerBlock: number }> = {
  1: { count: 1, dataPerBlock: 16, ecPerBlock: 10 },
  2: { count: 1, dataPerBlock: 28, ecPerBlock: 16 },
  3: { count: 1, dataPerBlock: 44, ecPerBlock: 26 },
  4: { count: 2, dataPerBlock: 32, ecPerBlock: 18 },
  5: { count: 2, dataPerBlock: 43, ecPerBlock: 24 },
  6: { count: 4, dataPerBlock: 27, ecPerBlock: 16 },
};

// GF(256) with primitive polynomial 0x11D
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    EXP[i] = EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ res[0];
    res.copyWithin(0, 1);
    res[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        res[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return res;
}

function encodeDataCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  // Mode: Byte (0100), character count indicator: 8 bits for Versions 1-9
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i], 8);
  }

  const maxBits = spec.dataCodewords * 8;
  const terminatorLen = Math.min(4, maxBits - bits.length);
  pushBits(0, terminatorLen);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const out = new Uint8Array(spec.dataCodewords);
  const byteCount = bits.length / 8;
  for (let i = 0; i < byteCount; i++) {
    let b = 0;
    for (let k = 0; k < 8; k++) {
      b = (b << 1) | bits[i * 8 + k];
    }
    out[i] = b;
  }

  const padBytes = [0xec, 0x11];
  for (let i = byteCount; i < spec.dataCodewords; i++) {
    out[i] = padBytes[(i - byteCount) & 1];
  }

  return out;
}

function interleaveCodewords(data: Uint8Array, version: number): Uint8Array {
  const blockCfg = BLOCKS_M[version];
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];

  for (let b = 0; b < blockCfg.count; b++) {
    const slice = data.subarray(
      b * blockCfg.dataPerBlock,
      (b + 1) * blockCfg.dataPerBlock
    );
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEc(slice, blockCfg.ecPerBlock));
  }

  const total =
    blockCfg.count * (blockCfg.dataPerBlock + blockCfg.ecPerBlock);
  const result = new Uint8Array(total);
  let idx = 0;

  for (let i = 0; i < blockCfg.dataPerBlock; i++) {
    for (let b = 0; b < blockCfg.count; b++) {
      result[idx++] = dataBlocks[b][i];
    }
  }
  for (let i = 0; i < blockCfg.ecPerBlock; i++) {
    for (let b = 0; b < blockCfg.count; b++) {
      result[idx++] = ecBlocks[b][i];
    }
  }

  return result;
}

function createMatrix(size: number): {
  modules: Uint8Array;
  isFunction: Uint8Array;
} {
  return {
    modules: new Uint8Array(size * size),
    isFunction: new Uint8Array(size * size),
  };
}

function setFuncModule(
  modules: Uint8Array,
  isFunction: Uint8Array,
  size: number,
  x: number,
  y: number,
  dark: boolean
) {
  const idx = y * size + x;
  modules[idx] = dark ? 1 : 0;
  isFunction[idx] = 1;
}

function drawFinderPattern(
  modules: Uint8Array,
  isFunction: Uint8Array,
  size: number,
  cx: number,
  cy: number
) {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx;
      const y = cy + dy;
      if (x < 0 || x >= size || y < 0 || y >= size) continue;
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      const dark = dist !== 2 && dist !== 4;
      setFuncModule(modules, isFunction, size, x, y, dark);
    }
  }
}

function drawAlignmentPattern(
  modules: Uint8Array,
  isFunction: Uint8Array,
  size: number,
  cx: number,
  cy: number
) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      setFuncModule(modules, isFunction, size, cx + dx, cy + dy, dist !== 1);
    }
  }
}

function drawFunctionPatterns(
  modules: Uint8Array,
  isFunction: Uint8Array,
  spec: VersionSpec
) {
  const { size, alignmentCenters } = spec;

  // Timing patterns
  for (let i = 0; i < size; i++) {
    setFuncModule(modules, isFunction, size, 6, i, i % 2 === 0);
    setFuncModule(modules, isFunction, size, i, 6, i % 2 === 0);
  }

  // Finder patterns
  drawFinderPattern(modules, isFunction, size, 3, 3);
  drawFinderPattern(modules, isFunction, size, size - 4, 3);
  drawFinderPattern(modules, isFunction, size, 3, size - 4);

  // Alignment patterns
  for (let i = 0; i < alignmentCenters.length; i++) {
    for (let j = 0; j < alignmentCenters.length; j++) {
      const x = alignmentCenters[i];
      const y = alignmentCenters[j];
      const overlapsFinder =
        (i === 0 && j === 0) ||
        (i === 0 && j === alignmentCenters.length - 1) ||
        (i === alignmentCenters.length - 1 && j === 0);
      if (!overlapsFinder) {
        drawAlignmentPattern(modules, isFunction, size, x, y);
      }
    }
  }

  // Reserve format info strips + dark module
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setFuncModule(modules, isFunction, size, 8, i, false);
      setFuncModule(modules, isFunction, size, i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFuncModule(modules, isFunction, size, size - 1 - i, 8, false);
    if (i < 7) {
      setFuncModule(modules, isFunction, size, 8, size - 1 - i, false);
    }
  }
  setFuncModule(modules, isFunction, size, 8, size - 8, true);
}

function drawCodewords(
  modules: Uint8Array,
  isFunction: Uint8Array,
  size: number,
  codewords: Uint8Array
) {
  let bitIdx = 0;
  const totalBits = codewords.length * 8;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        const idx = y * size + x;
        if (!isFunction[idx] && bitIdx < totalBits) {
          const byte = codewords[bitIdx >>> 3];
          const bit = (byte >>> (7 - (bitIdx & 7))) & 1;
          modules[idx] = bit;
          bitIdx++;
        }
      }
    }
  }
}

function computeFormatBits(mask: number): number {
  // ECC Level M = 00
  const data = (0b00 << 3) | mask;
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if ((rem >>> (i + 10)) & 1) {
      rem ^= 0x537 << i;
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function drawFormatBits(modules: Uint8Array, size: number, mask: number) {
  const bits = computeFormatBits(mask);

  for (let i = 0; i <= 5; i++) {
    modules[i * size + 8] = (bits >>> i) & 1;
  }
  modules[7 * size + 8] = (bits >>> 6) & 1;
  modules[8 * size + 8] = (bits >>> 7) & 1;
  modules[8 * size + 7] = (bits >>> 8) & 1;
  for (let i = 9; i < 15; i++) {
    modules[8 * size + (14 - i)] = (bits >>> i) & 1;
  }

  for (let i = 0; i < 8; i++) {
    modules[8 * size + (size - 1 - i)] = (bits >>> i) & 1;
  }
  for (let i = 8; i < 15; i++) {
    modules[(size - 15 + i) * size + 8] = (bits >>> i) & 1;
  }
  modules[(size - 8) * size + 8] = 1;
}

function maskCondition(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

function applyMask(
  modules: Uint8Array,
  isFunction: Uint8Array,
  size: number,
  mask: number
): Uint8Array {
  const out = new Uint8Array(modules);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      if (!isFunction[idx] && maskCondition(mask, x, y)) {
        out[idx] ^= 1;
      }
    }
  }
  drawFormatBits(out, size, mask);
  return out;
}

function scorePenalty(modules: Uint8Array, size: number): number {
  let penalty = 0;

  // Rule 1: runs of 5+ same-color modules
  for (let y = 0; y < size; y++) {
    let runColor = -1;
    let runLen = 0;
    for (let x = 0; x < size; x++) {
      const c = modules[y * size + x];
      if (c === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = c;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let x = 0; x < size; x++) {
    let runColor = -1;
    let runLen = 0;
    for (let y = 0; y < size; y++) {
      const c = modules[y * size + x];
      if (c === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = c;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 blocks
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y * size + x];
      if (
        c === modules[y * size + x + 1] &&
        c === modules[(y + 1) * size + x] &&
        c === modules[(y + 1) * size + x + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // Rule 4: dark ratio balance
  let darkCount = 0;
  for (let i = 0; i < modules.length; i++) {
    darkCount += modules[i];
  }
  const pct = (darkCount * 100) / modules.length;
  const k = Math.floor(Math.abs(pct - 50) / 5);
  penalty += k * 10;

  return penalty;
}

export interface QrMatrix {
  size: number;
  modules: boolean[][];
}

export function generateQrMatrix(text: string): QrMatrix {
  const bytes = new TextEncoder().encode(text);
  // 4 bits mode + 8 bits length -> max bytes = dataCodewords - 2
  const spec = VERSIONS_M.find((v) => bytes.length <= v.dataCodewords - 2);
  if (!spec) {
    throw new Error('QR payload exceeds supported length');
  }

  const data = encodeDataCodewords(bytes, spec);
  const allCodewords = interleaveCodewords(data, spec.version);
  const { modules, isFunction } = createMatrix(spec.size);

  drawFunctionPatterns(modules, isFunction, spec);
  drawCodewords(modules, isFunction, spec.size, allCodewords);

  let bestMask = 0;
  let bestScore = Infinity;
  let bestModules = modules;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = applyMask(modules, isFunction, spec.size, mask);
    const score = scorePenalty(candidate, spec.size);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  void bestMask;

  const matrix: boolean[][] = [];
  for (let y = 0; y < spec.size; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < spec.size; x++) {
      row.push(bestModules[y * spec.size + x] === 1);
    }
    matrix.push(row);
  }

  return { size: spec.size, modules: matrix };
}
