export const RANKS = ['SS', 'S', 'A', 'B', 'C', 'D', 'E']

export const emptyTiers = () => Object.fromEntries(RANKS.map((rank) => [rank, []]))

export const placed = (tiers) => RANKS.flatMap((rank) => tiers?.[rank] ?? [])

export function moveItems(tiers, ids, rank, before) {
  const next = Object.fromEntries(RANKS.map((r) => [r, (tiers?.[r] ?? []).filter((item) => !ids.includes(item))]))
  if (!RANKS.includes(rank)) return next
  const at = before ? next[rank].indexOf(before) : -1
  next[rank].splice(at < 0 ? next[rank].length : at, 0, ...ids)
  return next
}
