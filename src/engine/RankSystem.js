// Centralized rank model shared by every scene so the rank meter is consistent
// everywhere (main menu, in-game HUD, leaderboard).
//
// A player's "mastery score" (0-100) blends how many levels they have cleared
// with how many stars they have earned:
//     score = completionPercent * 0.6 + starPercent * 0.4
// The score maps onto seven ascending rank tiers.

export const RANK_TIERS = [
  { name: 'Rookie',    icon: '\u{1F331}', color: '#7bed9f', threshold: 0 },   // sprout
  { name: 'Driver',    icon: '\u{1F697}', color: '#74b9ff', threshold: 12 },  // car
  { name: 'Skilled',   icon: '\u26A1',    color: '#4ecdc4', threshold: 28 },  // bolt
  { name: 'Pro',       icon: '\u{1F525}', color: '#ffa502', threshold: 45 },  // fire
  { name: 'Ace',       icon: '\u{1F31F}', color: '#ff6b6b', threshold: 62 },  // star
  { name: 'Master',    icon: '\u{1F48E}', color: '#e94560', threshold: 78 },  // gem
  { name: 'Legend',    icon: '\u{1F3C6}', color: '#ffd700', threshold: 92 },  // trophy
];

export function rankForScore(score) {
  let idx = 0;
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (score >= RANK_TIERS[i].threshold) { idx = i; break; }
  }
  return idx;
}

/**
 * Compute everything the rank meter needs from a LevelManager instance.
 */
export function getRankInfo(levelManager) {
  const completed = levelManager.getCompletedCount();
  const totalLevels = levelManager.getTotalLevels();
  const totalStars = levelManager.getTotalStars();
  const maxStars = levelManager.getMaxStars();

  const completionPercent = totalLevels > 0 ? (completed / totalLevels) * 100 : 0;
  const starPercent = maxStars > 0 ? (totalStars / maxStars) * 100 : 0;
  const score = completionPercent * 0.6 + starPercent * 0.4;

  const rankIndex = rankForScore(score);
  const rank = RANK_TIERS[rankIndex];
  const nextRank = rankIndex < RANK_TIERS.length - 1 ? RANK_TIERS[rankIndex + 1] : null;

  let progressToNext = 1; // already at max
  if (nextRank) {
    const span = nextRank.threshold - rank.threshold;
    progressToNext = span > 0 ? Math.min(Math.max((score - rank.threshold) / span, 0), 1) : 0;
  }

  return {
    completed,
    totalLevels,
    totalStars,
    maxStars,
    score,
    rank,
    rankIndex,
    nextRank,
    progressToNext,
  };
}
