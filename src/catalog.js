import { spread } from '../shared/spread.js'

let data
let characters
let outfits
let groupLabels

export let groups

export let otherSamples

export function setCatalog(next) {
  data = next
  characters = new Map(data.characters.map((character) => [character.id, character]))
  outfits = new Map(data.outfits.map((outfit) => [outfit.id, outfit]))
  groupLabels = new Map(data.groups.map((group) => [group.id, group.label]))
  groups = data.groups
  otherSamples = data.others
}

const outfitsOf = (group) => data.outfits.filter((outfit) => outfit.groups.includes(group))

export const coveredBy = (group) =>
  groups.filter(({ id }) => id !== group && outfitsOf(id).every((outfit) => outfit.groups.includes(group))).map(({ id }) => id)

export const groupNames = (list) => list.groups.map((id) => groupLabels.get(id) ?? id)

export const groupsLabel = (list) => [...groupNames(list), ...(list.others ? ['Others'] : [])].join(' · ')

const versioned = (path) => `/umas/${path}.webp?v=${data.versions[path]}`

export const imageOf = (id) => versioned(id)

export const faceOf = (id) => versioned(`faces/${id}`)

export function nameOf(id) {
  const outfit = outfits.get(id)
  return outfit ? characters.get(outfit.char).name : 'Unknown uma'
}

export const namesOf = (ids, count) => [...new Set(ids.map(nameOf))].slice(0, count)

export const titleOf = (id) => outfits.get(id)?.title ?? ''

export function labelOf(id) {
  const title = outfits.get(id)?.title
  return title ? `${nameOf(id)} · ${title}` : nameOf(id)
}

export const isOther = (id) => Boolean(characters.get(outfits.get(id)?.char)?.other)

export const pickingOrder = (ids) => [...ids].sort((a, b) => isOther(a) - isOther(b) || labelOf(a).localeCompare(labelOf(b)))

export function isVisible(id, list) {
  const outfit = outfits.get(id)
  return Boolean(outfit) && (list.jp || outfit.global)
}

export const spreadOf = (ids) => spread(ids.map((id) => ({ id, crop: outfits.get(id)?.crop }))).map((item) => item?.id)

export const visibleIn = (list, ids) => ids.filter((id) => isVisible(id, list))

export function candidatesFor(list) {
  return data.outfits
    .filter((outfit) => isVisible(outfit.id, list))
    .filter((outfit) => (characters.get(outfit.char).other ? list.others : outfit.groups.some((group) => list.groups.includes(group))))
    .map((outfit) => outfit.id)
}

export const idsIn = (group) => outfitsOf(group).map((outfit) => outfit.id)

export const avatars = () =>
  data.outfits.filter((outfit) => outfit.groups.includes('racing') || outfit.groups.includes('alt') || outfit.id.endsWith('-other')).map((outfit) => outfit.id)
