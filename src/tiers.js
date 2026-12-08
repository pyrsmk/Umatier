import { RANKS, emptyTiers } from '../shared/tiers.js'

export { RANKS, emptyTiers, moveItems, placed } from '../shared/tiers.js'

const BEST = 10
const STEP = 1.5

export const rankOfScore = (score) => RANKS[Math.min(RANKS.length - 1, Math.max(0, Math.round((BEST - score) / STEP)))]

export function communityTiers(scores) {
  const tiers = emptyTiers()
  for (const { id, score } of scores) tiers[rankOfScore(score)].push(id)
  return tiers
}
