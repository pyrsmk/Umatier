import { visibleIn } from './catalog.js'
import { plural } from './format.js'
import { listPath, rankingPath } from './links.js'
import { communityTiers, placed, RANKS } from './tiers.js'

const ROWS = 3

function rowsOf(list, tiers) {
  const all = RANKS.map((rank) => ({ rank, ids: visibleIn(list, tiers[rank] ?? []) }))
  const filled = all.filter(({ ids }) => ids.length)
  return (filled.length ? filled : all).slice(0, ROWS)
}

function hash(text) {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0), 16777619)
  return (value >>> 0).toString(36)
}

export function communityCard(list, scores) {
  const best = [...scores].sort((a, b) => b.score - a.score)
  return {
    path: listPath(list),
    title: list.title,
    subtitle: `Community tier list · ${plural(list.trainers, 'trainer')}`,
    rows: rowsOf(list, communityTiers(best)),
  }
}

export function rankingCard(list, tiers, profile) {
  return {
    path: rankingPath(list, profile),
    title: list.title,
    subtitle: `${profile.name}’s ranking · ${plural(visibleIn(list, placed(tiers)).length, 'uma')}`,
    rows: rowsOf(list, tiers),
  }
}

export const imagePathOf = (card) => `/og${card.path}.png?v=${hash(JSON.stringify(card))}`
