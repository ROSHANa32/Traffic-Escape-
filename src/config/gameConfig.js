// Game configuration constants
export const GRID_SIZE = 6;
export const EXIT_ROW = 2; // 0-indexed row where the exit is (row 3 in 1-indexed)
export const EXIT_COL = 5; // Right edge

// ---------------------------------------------------------------------------
// THEME — single source of truth for the "Traffic Escape!" cross-road look.
// A polished casual car-unblock puzzler shown from directly overhead: a soft
// foggy-daylight sky, a city block surround (pitched-roof houses, trees,
// grass), a grey asphalt road INTERSECTION with white dashed lane markings,
// glossy white/light-grey cartoon cars with directional roof arrows, and a
// single bright yellow/orange hero car. All assets are generated
// programmatically with Phaser graphics — no trademarked names, logos, fonts,
// or art are used. The chunky golden "TRAFFIC ESCAPE!" wordmark is an original
// stylized text treatment.
// ---------------------------------------------------------------------------
export const COLORS = {
  // --- Background (a soft, hazy daylight gradient drawn by ui/Theme.js) ---
  background: 0xd2dde2,   // solid fallback haze
  bgTop: 0xb7cad6,        // pale, foggy sky at the top
  bgBottom: 0xe6edec,     // washed-out light near the horizon
  ground: 0x8cc06a,       // friendly grass band at the very bottom
  cloud: 0xffffff,        // soft fog wisps / clouds

  // --- City surround (houses + trees framing the roads) ---
  grass: 0x8cc06a,        // grass blocks
  grassDark: 0x77ad57,    // grass shading
  houseWall: 0xe9d8b8,    // warm cream house wall
  houseWallAlt: 0xd9c4a0, // alt wall tone
  roofBrown: 0x9c5a36,    // brown pitched roof
  roofDark: 0x4f3b30,     // dark pitched roof
  treeLeaf: 0x4f9e4d,     // tree canopy
  treeLeafDark: 0x3c7d3b, // tree canopy shade
  treeTrunk: 0x7a5230,    // tree trunk

  // --- Board / road intersection ---
  boardFrame: 0x39414d,       // dark curb framing the roads
  boardFrameLight: 0x515b6a,  // curb top-bevel highlight
  boardSurface: 0x6f7884,     // grey asphalt road
  boardSurfaceAlt: 0x66707c,  // alternating asphalt tint
  gridBackground: 0x6f7884,   // (legacy key) -> asphalt
  gridLines: 0x59626e,        // subtle asphalt seams
  laneMarking: 0xf3f4f0,      // white dashed lane markings
  cityBlock: 0x8cc06a,        // grass corner blocks (forms the road cross)
  cellHighlight: 0x828b97,

  // --- Vehicles ---
  // The player's car follows COLORS.playerCar (bright yellow/orange). Every
  // other car is rendered as a glossy white / light-grey cartoon car by
  // ui/Theme.js (carWhites) regardless of the hue baked into the level data,
  // matching the overhead traffic-jam reference. Level data is untouched, so
  // gameplay/solver behaviour is preserved.
  playerCar: 0xffb02e,        // bright yellow/orange hero car
  carWhites: [
    0xf4f7fa, // bright white
    0xe8eef4, // light grey
    0xdfe7ee, // cool grey
    0xeef2f6, // soft white
    0xd8e2ea, // pale blue-grey
  ],
  carShadow: 0x6f8bab,        // soft blue car shadow
  vehicles: [
    0x4ecdc4, 0xffe66d, 0x95e1d3, 0xf38181, 0xaa96da,
    0xfcbad3, 0xa8d8ea, 0xf6ab6c, 0x7bed9f, 0xdfe6e9,
    0x6c5ce7, 0xfdcb6e, 0x00b894, 0xe17055, 0x74b9ff,
  ],

  exitArrow: 0x35c75a,    // green exit gate / arrow
  star: 0xffc524,
  starEmpty: 0xcbd5dd,

  // --- Text ---
  text: 0x2c3e50,         // dark navy (primary text on light bg)
  textLight: 0xffffff,    // white (text on coloured buttons / dark panels)
  textSecondary: 0x6b7a8d,

  // --- Title wordmark ---
  titleFill: 0xffd23f,    // golden yellow "TRAFFIC ESCAPE!" fill
  titleStroke: 0x3a2a08,  // dark outline

  // --- Buttons (chunky + vivid) ---
  buttonPrimary: 0x36c46a,   // green PLAY
  buttonSecondary: 0x4a90e2, // blue
  buttonText: 0xffffff,
  overlay: 0x1b2430,         // overlay tint (darkened asphalt)
  success: 0x36c46a,
};

// Convenient hex-string variants for Phaser text styles (which want strings).
export const HEX = {
  text: '#2c3e50',
  textSecondary: '#6b7a8d',
  textMuted: '#9aa7b4',
  light: '#ffffff',
  player: '#ffb02e',
  primary: '#36c46a',
  secondary: '#4a90e2',
  star: '#ffc524',
  frame: '#39414d',
  titleFill: '#ffd23f',
  titleStroke: '#3a2a08',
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
