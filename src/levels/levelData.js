import { COLORS } from '../config/gameConfig.js';

// Level data format:
// Each vehicle: { id, type, orientation, row, col, color, isPlayer }
// Player car is always: type='car', orientation='horizontal', row=2 (exit row), isPlayer=true

const vehicleColors = COLORS.vehicles;

function c(idx) { return vehicleColors[idx % vehicleColors.length]; }

// Basic levels (1-25): Few vehicles, simple solutions
const basicLevels = [
  // Level 1: Just one blocker
  { id: 1, optimalMoves: 1, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 4, color: c(0), isPlayer: false },
  ]},
  // Level 2
  { id: 2, optimalMoves: 2, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 1, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 4, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'horizontal', row: 0, col: 4, color: c(1), isPlayer: false },
  ]},
  // Level 3
  { id: 3, optimalMoves: 3, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 1, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 2, col: 5, color: c(1), isPlayer: false },
  ]},
  // Level 4
  { id: 4, optimalMoves: 3, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 2, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 4, col: 4, color: c(2), isPlayer: false },
  ]},
  // Level 5
  { id: 5, optimalMoves: 4, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 1, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'truck', orientation: 'vertical', row: 1, col: 5, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 0, col: 4, color: c(2), isPlayer: false },
  ]},
  // Level 6
  { id: 6, optimalMoves: 4, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 1, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 1, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 0, col: 3, color: c(2), isPlayer: false },
  ]},
  // Level 7
  { id: 7, optimalMoves: 5, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'horizontal', row: 0, col: 0, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'vertical', row: 3, col: 5, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'horizontal', row: 5, col: 4, color: c(3), isPlayer: false },
  ]},
  // Level 8
  { id: 8, optimalMoves: 5, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'truck', orientation: 'vertical', row: 2, col: 3, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 1, col: 4, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 0, col: 5, color: c(3), isPlayer: false },
  ]},
  // Level 9
  { id: 9, optimalMoves: 5, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 1, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 2, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'truck', orientation: 'horizontal', row: 4, col: 3, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 4, col: 0, color: c(3), isPlayer: false },
  ]},
  // Level 10
  { id: 10, optimalMoves: 6, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 1, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 0, col: 3, color: c(2), isPlayer: false },
    { id: 'v4', type: 'truck', orientation: 'vertical', row: 3, col: 5, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 5, col: 0, color: c(4), isPlayer: false },
  ]},
  // Level 11
  { id: 11, optimalMoves: 6, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 0, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 3, col: 1, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 3, col: 5, color: c(3), isPlayer: false },
  ]},
  // Level 12
  { id: 12, optimalMoves: 6, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 1, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'horizontal', row: 0, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'vertical', row: 3, col: 4, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'horizontal', row: 5, col: 3, color: c(3), isPlayer: false },
  ]},
  // Level 13
  { id: 13, optimalMoves: 7, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'truck', orientation: 'vertical', row: 1, col: 5, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 4, col: 3, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 0, col: 4, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 1, col: 0, color: c(4), isPlayer: false },
  ]},
  // Level 14
  { id: 14, optimalMoves: 7, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 1, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 0, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'truck', orientation: 'horizontal', row: 4, col: 2, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 4, col: 5, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 3, col: 0, color: c(4), isPlayer: false },
  ]},
  // Level 15
  { id: 15, optimalMoves: 7, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 4, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'horizontal', row: 0, col: 2, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'vertical', row: 3, col: 3, color: c(2), isPlayer: false },
    { id: 'v4', type: 'truck', orientation: 'horizontal', row: 5, col: 2, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'vertical', row: 0, col: 1, color: c(4), isPlayer: false },
  ]},
  // Level 16
  { id: 16, optimalMoves: 8, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'truck', orientation: 'vertical', row: 0, col: 5, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 3, col: 3, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 4, col: 3, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 1, col: 3, color: c(4), isPlayer: false },
  ]},
  // Level 17
  { id: 17, optimalMoves: 8, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 1, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 0, col: 5, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 4, col: 0, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 3, col: 4, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 0, col: 0, color: c(4), isPlayer: false },
  ]},
  // Level 18
  { id: 18, optimalMoves: 8, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 1, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 3, col: 3, color: c(1), isPlayer: false },
    { id: 'v3', type: 'truck', orientation: 'vertical', row: 0, col: 5, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'horizontal', row: 5, col: 3, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 0, col: 0, color: c(4), isPlayer: false },
    { id: 'v6', type: 'car', orientation: 'vertical', row: 4, col: 0, color: c(5), isPlayer: false },
  ]},
  // Level 19
  { id: 19, optimalMoves: 9, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 0, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 3, col: 4, color: c(2), isPlayer: false },
    { id: 'v4', type: 'truck', orientation: 'horizontal', row: 5, col: 0, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'vertical', row: 3, col: 0, color: c(4), isPlayer: false },
    { id: 'v6', type: 'car', orientation: 'horizontal', row: 1, col: 0, color: c(5), isPlayer: false },
  ]},
  // Level 20
  { id: 20, optimalMoves: 9, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'truck', orientation: 'vertical', row: 1, col: 5, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 4, col: 0, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 4, col: 2, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 0, col: 4, color: c(4), isPlayer: false },
    { id: 'v6', type: 'truck', orientation: 'horizontal', row: 5, col: 3, color: c(5), isPlayer: false },
  ]},
  // Level 21
  { id: 21, optimalMoves: 9, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 2, col: 3, color: c(1), isPlayer: false },
    { id: 'v3', type: 'truck', orientation: 'vertical', row: 0, col: 4, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'horizontal', row: 4, col: 0, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 5, col: 4, color: c(4), isPlayer: false },
    { id: 'v6', type: 'car', orientation: 'vertical', row: 4, col: 3, color: c(5), isPlayer: false },
  ]},
  // Level 22
  { id: 22, optimalMoves: 10, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 1, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 0, col: 5, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 3, col: 4, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 4, col: 4, color: c(3), isPlayer: false },
    { id: 'v5', type: 'truck', orientation: 'horizontal', row: 5, col: 0, color: c(4), isPlayer: false },
    { id: 'v6', type: 'car', orientation: 'vertical', row: 3, col: 0, color: c(5), isPlayer: false },
  ]},
  // Level 23
  { id: 23, optimalMoves: 10, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 1, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'truck', orientation: 'vertical', row: 0, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'horizontal', row: 3, col: 0, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'vertical', row: 4, col: 1, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 5, col: 4, color: c(4), isPlayer: false },
    { id: 'v6', type: 'car', orientation: 'vertical', row: 3, col: 5, color: c(5), isPlayer: false },
    { id: 'v7', type: 'car', orientation: 'horizontal', row: 0, col: 0, color: c(6), isPlayer: false },
  ]},
  // Level 24
  { id: 24, optimalMoves: 10, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'car', orientation: 'vertical', row: 0, col: 3, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 2, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'truck', orientation: 'vertical', row: 3, col: 5, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'horizontal', row: 4, col: 0, color: c(3), isPlayer: false },
    { id: 'v5', type: 'car', orientation: 'horizontal', row: 0, col: 4, color: c(4), isPlayer: false },
    { id: 'v6', type: 'truck', orientation: 'horizontal', row: 5, col: 0, color: c(5), isPlayer: false },
  ]},
  // Level 25
  { id: 25, optimalMoves: 11, vehicles: [
    { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: 0, color: COLORS.playerCar, isPlayer: true },
    { id: 'v1', type: 'truck', orientation: 'vertical', row: 0, col: 2, color: c(0), isPlayer: false },
    { id: 'v2', type: 'car', orientation: 'vertical', row: 0, col: 4, color: c(1), isPlayer: false },
    { id: 'v3', type: 'car', orientation: 'vertical', row: 2, col: 5, color: c(2), isPlayer: false },
    { id: 'v4', type: 'car', orientation: 'horizontal', row: 3, col: 3, color: c(3), isPlayer: false },
    { id: 'v5', type: 'truck', orientation: 'horizontal', row: 5, col: 0, color: c(4), isPlayer: false },
    { id: 'v6', type: 'car', orientation: 'vertical', row: 3, col: 0, color: c(5), isPlayer: false },
    { id: 'v7', type: 'car', orientation: 'horizontal', row: 1, col: 0, color: c(6), isPlayer: false },
  ]},
];

// Generate medium, hard, and expert levels procedurally based on templates
function generateLevels(startId, count, baseOptimal, vehicleCount) {
  const levels = [];
  for (let i = 0; i < count; i++) {
    const id = startId + i;
    const optimal = baseOptimal + Math.floor(i / 5) * 2;
    const vehicles = [
      { id: 'player', type: 'car', orientation: 'horizontal', row: 2, col: Math.floor(i % 3), color: COLORS.playerCar, isPlayer: true }
    ];

    // Use deterministic pseudo-random based on level id
    const seed = id * 7 + 13;
    const positions = [];

    for (let v = 0; v < vehicleCount + Math.floor(i / 8); v++) {
      const vId = `v${v + 1}`;
      const orientRand = (seed + v * 31) % 7;
      const orientation = orientRand < 4 ? 'vertical' : 'horizontal';
      const type = (seed + v * 17) % 5 === 0 ? 'truck' : 'car';
      const length = type === 'truck' ? 3 : 2;

      let row, col;
      let attempts = 0;
      let valid = false;

      while (attempts < 20 && !valid) {
        if (orientation === 'horizontal') {
          row = ((seed + v * 11 + attempts * 3) % 6);
          col = ((seed + v * 7 + attempts * 5) % (6 - length + 1));
        } else {
          row = ((seed + v * 13 + attempts * 7) % (6 - length + 1));
          col = ((seed + v * 9 + attempts * 3) % 6);
        }

        // Skip if on player row and overlaps
        if (row === 2 && orientation === 'horizontal') {
          attempts++;
          continue;
        }

        // Check overlap
        valid = true;
        const cells = [];
        for (let c = 0; c < length; c++) {
          const cr = orientation === 'vertical' ? row + c : row;
          const cc = orientation === 'horizontal' ? col + c : col;
          cells.push(`${cr},${cc}`);
        }

        for (const pos of positions) {
          if (cells.some(c => pos.includes(c))) {
            valid = false;
            break;
          }
        }

        // Don't block exit completely on player row
        const playerCol = Math.floor(i % 3);
        if (orientation === 'vertical') {
          for (let c = 0; c < length; c++) {
            if (row + c === 2 && col <= playerCol + 1) {
              valid = false;
              break;
            }
          }
        }

        attempts++;
      }

      if (valid) {
        positions.push(
          Array.from({ length }, (_, c) => {
            const cr = orientation === 'vertical' ? row + c : row;
            const cc = orientation === 'horizontal' ? col + c : col;
            return `${cr},${cc}`;
          })
        );
        vehicles.push({
          id: vId,
          type,
          orientation,
          row,
          col,
          color: c(v),
          isPlayer: false
        });
      }
    }

    levels.push({ id, optimalMoves: optimal, vehicles });
  }
  return levels;
}

const mediumLevels = generateLevels(26, 25, 10, 5);
const hardLevels = generateLevels(51, 25, 14, 7);
const expertLevels = generateLevels(76, 25, 18, 9);
const masterLevels = generateLevels(101, 20, 25, 12);

export const levels = [...basicLevels, ...mediumLevels, ...hardLevels, ...expertLevels, ...masterLevels];
