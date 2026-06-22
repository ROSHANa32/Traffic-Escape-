// Deterministic generator that produces 120 guaranteed-solvable Rush-Hour-style
// levels with a smooth difficulty curve, then writes src/levels/levelData.js as
// static data (each level's optimalMoves = exact BFS-minimal solution length).
//
// Run: node scripts/generateLevels.mjs
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GRID = 6;
const EXIT_ROW = 2;

// ---- Seeded RNG (mulberry32) for reproducible output ----
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20240617);
const ri = (n) => Math.floor(rand() * n);

// ---- Mechanics ----
function cellsOf(v) {
  const out = [];
  for (let i = 0; i < v.length; i++) {
    if (v.orientation === 'horizontal') out.push([v.row, v.col + i]);
    else out.push([v.row + i, v.col]);
  }
  return out;
}
function buildOccupancy(vehicles) {
  const grid = Array.from({ length: GRID }, () => Array(GRID).fill(null));
  for (const v of vehicles) {
    for (const [r, c] of cellsOf(v)) {
      if (r < 0 || r >= GRID || c < 0 || c >= GRID) return null;
      if (grid[r][c] !== null) return null;
      grid[r][c] = v.id;
    }
  }
  return grid;
}
function normalize(vehicles) {
  return vehicles.map(v => `${v.id}:${v.row},${v.col}`).sort().join('|');
}
function isWin(vehicles) {
  const p = vehicles.find(v => v.isPlayer);
  const rightmost = p.orientation === 'horizontal' ? p.col + p.length - 1 : p.col;
  return p.row === EXIT_ROW && rightmost >= GRID - 1;
}
function cloneMove(vehicles, idx, nr, nc) {
  const copy = vehicles.map(v => ({ ...v }));
  copy[idx].row = nr; copy[idx].col = nc;
  return copy;
}
function neighbors(vehicles) {
  const result = [];
  const grid = buildOccupancy(vehicles);
  if (!grid) return result;
  for (let idx = 0; idx < vehicles.length; idx++) {
    const v = vehicles[idx];
    if (v.orientation === 'horizontal') {
      for (let nc = v.col - 1; nc >= 0; nc--) { if (grid[v.row][nc] !== null) break; result.push(cloneMove(vehicles, idx, v.row, nc)); }
      for (let nc = v.col + 1; nc + v.length - 1 < GRID; nc++) { if (grid[v.row][nc + v.length - 1] !== null) break; result.push(cloneMove(vehicles, idx, v.row, nc)); }
    } else {
      for (let nr = v.row - 1; nr >= 0; nr--) { if (grid[nr][v.col] !== null) break; result.push(cloneMove(vehicles, idx, nr, v.col)); }
      for (let nr = v.row + 1; nr + v.length - 1 < GRID; nr++) { if (grid[nr + v.length - 1][v.col] !== null) break; result.push(cloneMove(vehicles, idx, nr, v.col)); }
    }
  }
  return result;
}
// BFS minimal solution length. Returns -1 if unsolvable or too complex.
function minMoves(vehicles, stateCap = 45000) {
  if (!buildOccupancy(vehicles)) return -1;
  if (isWin(vehicles)) return 0;
  const seen = new Set([normalize(vehicles)]);
  let frontier = [vehicles];
  let depth = 0;
  while (frontier.length) {
    depth++;
    if (depth > 40) return -1;
    const next = [];
    for (const state of frontier) {
      for (const nb of neighbors(state)) {
        const key = normalize(nb);
        if (seen.has(key)) continue;
        if (isWin(nb)) return depth;
        seen.add(key);
        next.push(nb);
      }
      if (seen.size > stateCap) return -1; // bail on explosive search spaces
    }
    frontier = next;
  }
  return -1;
}

// ---- Random puzzle generation ----
function makeCandidate(vehicleCount) {
  const vehicles = [];
  // Player: row 2, horizontal, length 2, starting col 0..3 (must not pre-win)
  const playerCol = ri(3); // 0..2 keeps it clearly away from exit
  vehicles.push({ id: 'player', type: 'car', orientation: 'horizontal', row: EXIT_ROW, col: playerCol, length: 2, isPlayer: true });
  const occ = () => buildOccupancy(vehicles);

  let placed = 0, attempts = 0;
  while (placed < vehicleCount && attempts < 200) {
    attempts++;
    const type = rand() < 0.32 ? 'truck' : 'car';
    const length = type === 'truck' ? 3 : 2;
    const orientation = rand() < 0.5 ? 'horizontal' : 'vertical';
    let row, col;
    if (orientation === 'horizontal') {
      row = ri(GRID);
      col = ri(GRID - length + 1);
      // never place another horizontal piece on the exit row (would be illegal blocker movement-wise it's fine, but avoid clutter on player's lane other than vertical blockers)
      if (row === EXIT_ROW) continue;
    } else {
      row = ri(GRID - length + 1);
      col = ri(GRID);
    }
    const cand = { id: `v${placed + 1}`, type, orientation, row, col, length, isPlayer: false };
    const test = [...vehicles, cand];
    if (buildOccupancy(test)) {
      vehicles.push(cand);
      placed++;
    }
  }
  return vehicles;
}

function tier(level) {
  if (level <= 25) return 'basic';
  if (level <= 50) return 'medium';
  if (level <= 75) return 'hard';
  if (level <= 100) return 'expert';
  return 'master';
}
function vehicleCountForTarget(target) {
  if (target <= 4) return 3 + ri(2);
  if (target <= 8) return 5 + ri(2);
  if (target <= 12) return 7 + ri(2);
  if (target <= 18) return 9 + ri(3);
  return 11 + ri(4);
}

// Build a pool of solvable puzzles keyed by minMoves.
const buckets = new Map(); // minMoves -> array of vehicle arrays
const sigs = new Set();
function addToPool(target, tries) {
  for (let t = 0; t < tries; t++) {
    const vc = vehicleCountForTarget(target);
    const cand = makeCandidate(vc);
    const sig = normalize(cand) + '#' + cand.length;
    if (sigs.has(sig)) continue;
    const mm = minMoves(cand);
    if (mm < 1) continue;
    sigs.add(sig);
    if (!buckets.has(mm)) buckets.set(mm, []);
    buckets.get(mm).push(cand);
  }
}

// Seed the pool: generate many candidates across difficulty targets.
console.error('Generating candidate pool...');
for (let target = 1; target <= 32; target++) {
  addToPool(target, 45);
  process.stderr.write('.');
}
process.stderr.write('\n');
// Top up sparse buckets.
for (let pass = 0; pass < 3; pass++) {
  for (let target = 1; target <= 32; target++) {
    const haveNear = (buckets.get(target) || []).length;
    if (haveNear < 5) addToPool(target, 60);
  }
  console.error('top-up pass', pass + 1, 'distinct buckets:', buckets.size);
}
// Extra effort on the mid and hard bands (rarer to find randomly), so the
// final sorted curve is well spread instead of clustering at a few move counts.
for (let pass = 0; pass < 2; pass++) {
  for (let target = 6; target <= 26; target++) {
    addToPool(target, 55);
  }
  console.error('mid/hard-end pass', pass + 1);
}

const palette = [
  0x4ecdc4, 0xffe66d, 0x95e1d3, 0xf38181, 0xaa96da, 0xfcbad3, 0xa8d8ea,
  0xf6ab6c, 0x7bed9f, 0xdfe6e9, 0x6c5ce7, 0xfdcb6e, 0x00b894, 0xe17055, 0x74b9ff,
];

// Selection: target a linear difficulty ramp from 1 up to the hardest puzzle
// we actually found, drawing the nearest available puzzle (without replacement)
// for each level, then sorting so the curve is strictly monotonic and evenly
// spread across the whole difficulty range (no clustering at one move count).
const allPuzzles = [];
for (const [mm, arr] of buckets) {
  for (const vehicles of arr) allPuzzles.push({ mm, vehicles });
}
allPuzzles.sort((a, b) => (a.mm - b.mm) || (a.vehicles.length - b.vehicles.length));
const maxMM = allPuzzles.length ? allPuzzles[allPuzzles.length - 1].mm : 1;
console.error('pool size:', allPuzzles.length, 'move range:',
  allPuzzles.length ? `1..${maxMM}` : 'n/a');
if (allPuzzles.length < 120) { console.error('FATAL: pool too small'); process.exit(1); }

// rebuild a consumable map keyed by mm
const available = new Map();
for (const [mm, arr] of buckets) available.set(mm, [...arr]);
function takeNearest(target) {
  for (let radius = 0; radius <= maxMM + 5; radius++) {
    for (const cand of [target - radius, target + radius]) {
      if (cand < 1) continue;
      const arr = available.get(cand);
      if (arr && arr.length) return { mm: cand, vehicles: arr.shift() };
    }
  }
  return null;
}

const picks = [];
for (let level = 1; level <= 120; level++) {
  const target = Math.max(1, Math.round(1 + ((level - 1) / 119) * (maxMM - 1)));
  const picked = takeNearest(target);
  if (!picked) { console.error('FAILED to fill level', level, 'target', target); process.exit(1); }
  picks.push(picked);
}
picks.sort((a, b) => (a.mm - b.mm) || (a.vehicles.length - b.vehicles.length));

const finalLevels = [];
picks.forEach((picked, i) => {
  const level = i + 1;
  let ci = 0;
  const vehicles = picked.vehicles.map(v => {
    if (v.isPlayer) {
      return { id: 'player', type: 'car', orientation: 'horizontal', row: v.row, col: v.col, color: 'PLAYER', isPlayer: true };
    }
    const color = palette[ci % palette.length]; ci++;
    return { id: v.id, type: v.type, orientation: v.orientation, row: v.row, col: v.col, color, isPlayer: false };
  });
  finalLevels.push({ id: level, optimalMoves: picked.mm, vehicles });
});

// Report distribution
const dist = finalLevels.map(l => l.optimalMoves);
console.error('Move distribution (level1..120):', dist.join(','));

// ---- Emit src/levels/levelData.js ----
function colorToken(color) {
  return color === 'PLAYER' ? 'COLORS.playerCar' : `0x${color.toString(16).padStart(6, '0')}`;
}
function vehicleLine(v) {
  return `    { id: '${v.id}', type: '${v.type}', orientation: '${v.orientation}', row: ${v.row}, col: ${v.col}, color: ${colorToken(v.color)}, isPlayer: ${v.isPlayer} },`;
}
let out = '';
out += `import { COLORS } from '../config/gameConfig.js';\n\n`;
out += `// AUTO-GENERATED by scripts/generateLevels.mjs — do not edit by hand.\n`;
out += `// Every level is verified solvable by a breadth-first search solver, and\n`;
out += `// optimalMoves is the exact minimal solution length (used for star ratings).\n`;
out += `// Difficulty ramps smoothly (monotonically) by minimal solution length, with\n`;
out += `// increasing vehicle congestion, from a 1-move level 1 to the hardest puzzles.\n\n`;
out += `export const levels = [\n`;
for (const lvl of finalLevels) {
  out += `  { id: ${lvl.id}, optimalMoves: ${lvl.optimalMoves}, vehicles: [\n`;
  for (const v of lvl.vehicles) out += vehicleLine(v) + '\n';
  out += `  ]},\n`;
}
out += `];\n`;

writeFileSync(join(__dirname, '..', 'src', 'levels', 'levelData.js'), out, 'utf8');
console.error('Wrote src/levels/levelData.js with', finalLevels.length, 'levels.');
