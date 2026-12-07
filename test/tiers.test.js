import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addItems, communityTiers, moveItem, rankOfScore } from '../src/tiers.js'

test('an average lands in the nearest tier', () => {
  assert.equal(rankOfScore(7), 'SS')
  assert.equal(rankOfScore(6.5), 'SS')
  assert.equal(rankOfScore(6.49), 'S')
  assert.equal(rankOfScore(1.4), 'E')
})

test('community scores are spread across tiers in score order', () => {
  const tiers = communityTiers([
    { id: 'a', score: 6.8 },
    { id: 'b', score: 6.6 },
    { id: 'c', score: 3.1 },
  ])
  assert.deepEqual(tiers.SS, ['a', 'b'])
  assert.deepEqual(tiers.C, ['c'])
  assert.deepEqual(tiers.S, [])
})

test('moving an uma inserts it before its new neighbour', () => {
  const tiers = { SS: ['a', 'b'], S: ['c', 'd'] }
  assert.deepEqual(moveItem(tiers, 'a', 'S', 'd'), { SS: ['b'], S: ['c', 'a', 'd'], A: [], B: [], C: [], D: [], E: [] })
  assert.deepEqual(moveItem(tiers, 'c', 'SS', null).SS, ['a', 'b', 'c'])
})

test('moving an uma out of the tiers unranks it', () => {
  const next = moveItem({ SS: ['a', 'b'] }, 'a', 'none', null)
  assert.deepEqual(next.SS, ['b'])
})

test('adding umas skips the ones already placed', () => {
  const next = addItems({ SS: ['a'], S: [] }, 'S', ['a', 'b', 'c'])
  assert.deepEqual(next.SS, ['a'])
  assert.deepEqual(next.S, ['b', 'c'])
})
