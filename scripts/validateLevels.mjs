// Solvability validator for all levels using BFS over board states.
// Mirrors the game's mechanics: 6x6 grid, player on row 2 must reach rightmost col >= 5.
import { levels } from '../src/levels/levelData.js';

const GRID = 6;
const EXIT_ROW = 2;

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
      if (r < 0 || r >= GRID || c < 0 || c >= GRID) return null; // out of bounds
      if (grid[r][c] !== null) return null; // overlap
      grid[r][c] = v.id;
    }
  }
  return grid;
}

function normalize(vehicles) {
  // state key from positions in stable id order
  return vehicles.map(v => `${v.id}:${v.row},${v.col}`).sort().join('|');
}

function isWin(vehicles) {
  const p = vehicles.find(v => v.isPlayer);
  if (!p) return false;
  const rightmost = p.orientation === 'horizontal' ? p.col + p.length - 1 : p.col;
  return p.row === EXIT_ROW && rightmost >= GRID - 1;
}

function neighbors(vehicles) {
  const result = [];
  const grid = buildOccupancy(vehicles);
  if (!grid) return result;
  for (let idx = 0; idx < vehicles.length; idx++) {
    const v = vehicles[idx];
    if (v.orientation === 'horizontal') {
      // move left
      for (let nc = v.col - 1; nc >= 0; nc--) {
        if (grid[v.row][nc] !== null) break;
        result.push(cloneMove(vehicles, idx, v.row, nc));
      }
      // move right
      for (let nc = v.col + 1; nc + v.length - 1 < GRID; nc++) {
        if (grid[v.row][nc + v.length - 1] !== null) break;
        result.push(cloneMove(vehicles, idx, v.row, nc));
      }
    } else {
      for (let nr = v.row - 1; nr >= 0; nr--) {
        if (grid[nr][v.col] !== null) break;
        result.push(cloneMove(vehicles, idx, nr, v.col));
      }
      for (let nr = v.row + 1; nr + v.length - 1 < GRID; nr++) {
        if (grid[nr + v.length - 1][v.col] !== null) break;
        result.push(cloneMove(vehicles, idx, nr, v.col));
      }
    }
  }
  return result;
}

function cloneMove(vehicles, idx, nr, nc) {
  const copy = vehicles.map(v => ({ ...v }));
  copy[idx].row = nr;
  copy[idx].col = nc;
  return copy;
}

function solve(level) {
  const start = level.vehicles.map(v => ({
    id: v.id, orientation: v.orientation, row: v.row, col: v.col,
    length: v.type === 'car' ? 2 : 3, isPlayer: !!v.isPlayer
  }));
  // initial validity
  if (!buildOccupancy(start)) return { solvable: false, reason: 'invalid-initial', moves: -1 };
  if (isWin(start)) return { solvable: true, moves: 0, reason: 'already-won' };

  const seen = new Set([normalize(start)]);
  let frontier = [start];
  let depth = 0;
  while (frontier.length) {
    depth++;
    const next = [];
    for (const state of frontier) {
      for (const nb of neighbors(state)) {
        const key = normalize(nb);
        if (seen.has(key)) continue;
        if (isWin(nb)) return { solvable: true, moves: depth, reason: 'solved' };
        seen.add(key);
        next.push(nb);
      }
    }
    frontier = next;
    if (depth > 60) break;
  }
  return { solvable: false, reason: 'no-solution', moves: -1 };
}

let unsolvable = [];
let trivial = [];
let stats = { total: levels.length, solvable: 0 };
for (const level of levels) {
  const res = solve(level);
  if (res.solvable) {
    stats.solvable++;
    if (res.moves === 0) trivial.push(level.id);
  } else {
    unsolvable.push({ id: level.id, reason: res.reason });
  }
}

console.log(JSON.stringify({
  total: stats.total,
  solvable: stats.solvable,
  unsolvableCount: unsolvable.length,
  trivialCount: trivial.length,
  trivial,
  unsolvable
}, null, 2));
