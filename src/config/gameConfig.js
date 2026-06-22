// Game configuration constants
export const GRID_SIZE = 6;
export const EXIT_ROW = 2; // 0-indexed row where the exit is (row 3 in 1-indexed)
export const EXIT_COL = 5; // Right edge

// ---------------------------------------------------------------------------
// THEME — single source of truth for the bright, Play-Store-style look.
// Inspired by friendly casual car-unblock puzzlers (Parking Jam / Traffic
// Escape): a cheerful sky-blue backdrop, a warm sandy parking-lot board framed
// in dark slate, glossy cartoon vehicles, and chunky vivid buttons.
// All assets are generated programmatically with Phaser graphics — no
// trademarked names, logos, or art are used.
// ---------------------------------------------------------------------------
export const COLORS = {
  // --- Background (a sky-blue vertical gradient drawn by ui/Theme.js) ---
  background: 0x8ed6f7,   // solid fallback sky
  bgTop: 0x4cb8f0,        // brighter top of the sky
  bgBottom: 0xbdeaff,     // soft light blue near the horizon
  ground: 0x9bd76b,       // friendly grass band at the very bottom
  cloud: 0xffffff,

  // --- Board / parking lot ---
  boardFrame: 0x34495e,       // dark slate frame around the lot
  boardFrameLight: 0x4d6478,  // frame top-bevel highlight
  boardSurface: 0xf2e2b3,     // warm sand asphalt
  boardSurfaceAlt: 0xe9d59a,  // alternating cell tint
  gridBackground: 0xf2e2b3,   // (legacy key) -> board surface
  gridLines: 0xd9c282,        // soft sandy grid lines
  cellHighlight: 0xfff6d6,

  // --- Vehicles ---
  // The player's car follows COLORS.playerCar. All other vehicle hues are
  // baked into the (verified) level data and are rendered as glossy cartoon
  // cars by GameScene — they are intentionally left untouched here.
  playerCar: 0xff4d4d,        // bright glossy red hero car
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

  exitArrow: 0x36c46a,    // green exit gate / arrow
  star: 0xffc524,
  starEmpty: 0xcbd5dd,

  // --- Text ---
  text: 0x2c3e50,         // dark navy (primary text on light bg)
  textLight: 0xffffff,    // white (text on coloured buttons / dark panels)
  textSecondary: 0x6b7a8d,

  // --- Buttons (chunky + vivid) ---
  buttonPrimary: 0x36c46a,   // green PLAY
  buttonSecondary: 0x4a90e2, // blue
  buttonText: 0xffffff,
  overlay: 0x123047,         // overlay tint (darkened sky)
  success: 0x36c46a,
};

// Convenient hex-string variants for Phaser text styles (which want strings).
export const HEX = {
  text: '#2c3e50',
  textSecondary: '#6b7a8d',
  textMuted: '#9aa7b4',
  light: '#ffffff',
  player: '#ff4d4d',
  primary: '#36c46a',
  secondary: '#4a90e2',
  star: '#ffc524',
  frame: '#34495e',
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
  BASIC: { label: 'Basic', range: [1, 25], color: 0x36c46a },
  MEDIUM: { label: 'Medium', range: [26, 50], color: 0x4a90e2 },
  HARD: { label: 'Hard', range: [51, 75], color: 0xff9f43 },
  EXPERT: { label: 'Expert', range: [76, 100], color: 0xff4d4d },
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
