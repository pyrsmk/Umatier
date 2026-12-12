import { test } from 'node:test'
import assert from 'node:assert/strict'
import { communityTiers, moveItems, rankOfScore } from '../src/tiers.js'

test('an average lands in the nearest tier', () => {
  assert.equal(rankOfScore(10), 'SS')
  assert.equal(rankOfScore(9.3), 'SS')
  assert.equal(rankOfScore(9.2), 'S')
  assert.equal(rankOfScore(7), 'A')
  assert.equal(rankOfScore(1.4), 'E')
})

test('community scores are spread across tiers in score order', () => {
  const tiers = communityTiers([
    { id: 'a', score: 9.8 },
    { id: 'b', score: 9.5 },
    { id: 'c', score: 4.2 },
  ])
  assert.deepEqual(tiers.SS, ['a', 'b'])
  assert.deepEqual(tiers.C, ['c'])
  assert.deepEqual(tiers.S, [])
})

test('moving an uma inserts it before its new neighbour', () => {
  const tiers = { SS: ['a', 'b'], S: ['c', 'd'] }
  assert.deepEqual(moveItems(tiers, ['a'], 'S', 'd'), { SS: ['b'], S: ['c', 'a', 'd'], A: [], B: [], C: [], D: [], E: [] })
  assert.deepEqual(moveItems(tiers, ['c'], 'SS', null).SS, ['a', 'b', 'c'])
})

test('moving an uma out of the tiers unranks it', () => {
  const next = moveItems({ SS: ['a', 'b'] }, ['a'], null, null)
  assert.deepEqual(next.SS, ['b'])
})

test('several umas move together, in order, into a ranking that does not exist yet', () => {
  const next = moveItems(null, ['b', 'c'], 'S', null)
  assert.deepEqual(next.S, ['b', 'c'])
  assert.deepEqual(next.SS, [])
})
