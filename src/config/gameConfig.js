// Game configuration constants
export const GRID_SIZE = 6;
export const EXIT_ROW = 2; // 0-indexed row where the exit is (row 3 in 1-indexed)
export const EXIT_COL = 5; // Right edge

// Colors
export const COLORS = {
  background: 0x1a1a2e,
  gridBackground: 0x16213e,
  gridLines: 0x0f3460,
  cellHighlight: 0x533483,
  playerCar: 0xe94560,
  vehicles: [
    0x4ecdc4, // teal
    0xffe66d, // yellow
    0x95e1d3, // mint
    0xf38181, // coral
    0xaa96da, // lavender
    0xfcbad3, // pink
    0xa8d8ea, // light blue
    0xf6ab6c, // orange
    0x7bed9f, // green
    0xdfe6e9, // light gray
    0x6c5ce7, // purple
    0xfdcb6e, // gold
    0x00b894, // emerald
    0xe17055, // burnt orange
    0x74b9ff, // sky blue
  ],
  exitArrow: 0xe94560,
  star: 0xffd700,
  starEmpty: 0x444444,
  text: 0xffffff,
  textSecondary: 0xaaaaaa,
  buttonPrimary: 0xe94560,
  buttonSecondary: 0x533483,
  buttonText: 0xffffff,
  overlay: 0x000000,
  success: 0x4ecdc4,
};

// Animation durations (ms)
export const ANIM = {
  vehicleSnap: 150,
  levelComplete: 500,
  menuTransition: 300,
  starReveal: 200,
  buttonPress: 100,
};

// Star rating thresholds (percentage over optimal moves)
export const STAR_THRESHOLDS = {
  three: 1.0,  // optimal or better
  two: 1.5,    // up to 50% over optimal
  one: 2.5,    // up to 150% over optimal
};

// Level difficulty categories
export const DIFFICULTY = {
  BASIC: { label: 'Basic', range: [1, 25], color: 0x4ecdc4 },
  MEDIUM: { label: 'Medium', range: [26, 50], color: 0xffe66d },
  HARD: { label: 'Hard', range: [51, 75], color: 0xf38181 },
  EXPERT: { label: 'Expert', range: [76, 100], color: 0xe94560 },
  MASTER: { label: 'Master', range: [101, 120], color: 0x6c5ce7 },
};

// Calculate cell size based on available screen space
export function calculateCellSize(width, height) {
  const padding = 40;
  const headerHeight = 80;
  const footerHeight = 80;
  const availableWidth = width - padding * 2;
  const availableHeight = height - headerHeight - footerHeight - padding * 2;
  const maxGridSize = Math.min(availableWidth, availableHeight);
  return Math.floor(maxGridSize / GRID_SIZE);
}
