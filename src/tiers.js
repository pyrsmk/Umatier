export const RANKS = ['SS', 'S', 'A', 'B', 'C', 'D', 'E']

export const emptyTiers = () => Object.fromEntries(RANKS.map((rank) => [rank, []]))

export const rankOfScore = (score) => RANKS[7 - Math.min(7, Math.max(1, Math.round(score)))]

export function communityTiers(scores) {
  const tiers = emptyTiers()
  for (const { id, score } of scores) tiers[rankOfScore(score)].push(id)
  return tiers
}

export const placed = (tiers) => RANKS.flatMap((rank) => tiers?.[rank] ?? [])

export function moveItem(tiers, id, rank, beforeId) {
  const next = Object.fromEntries(RANKS.map((r) => [r, (tiers[r] ?? []).filter((item) => item !== id)]))
  if (!RANKS.includes(rank)) return next
  const at = beforeId ? next[rank].indexOf(beforeId) : -1
  if (at < 0) next[rank].push(id)
  else next[rank].splice(at, 0, id)
  return next
}

export function addItems(tiers, rank, ids) {
  const next = moveItem(tiers, null, null, null)
  next[rank] = [...next[rank], ...ids.filter((id) => !placed(tiers).includes(id))]
  return next
}
