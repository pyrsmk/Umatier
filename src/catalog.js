import data from './data/umas.json'
import { server } from './server.js'

const characters = new Map(data.characters.map((character) => [character.id, character]))
const outfits = new Map(data.outfits.map((outfit) => [outfit.id, outfit]))

export const groups = data.groups

const outfitsOf = (group) => data.outfits.filter((outfit) => outfit.groups.includes(group))

export const coveredBy = (group) =>
  groups.filter(({ id }) => id !== group && outfitsOf(id).every((outfit) => outfit.groups.includes(group))).map(({ id }) => id)

const groupLabels = new Map(data.groups.map((group) => [group.id, group.label]))

export const groupsLabel = (list) => [...list.groups.map((id) => groupLabels.get(id) ?? id), ...(list.others ? ['Others'] : [])].join(' · ')

export const imageOf = (id) => `/umas/${id}.webp`

export function nameOf(id) {
  const outfit = outfits.get(id)
  return outfit ? characters.get(outfit.char).name : 'Unknown uma'
}

export function labelOf(id) {
  const title = outfits.get(id)?.title
  return title ? `${nameOf(id)} · ${title}` : nameOf(id)
}

export function isVisible(id) {
  const outfit = outfits.get(id)
  return Boolean(outfit) && (server.value === 'jp' || outfit.global)
}

export function candidatesFor(list) {
  return data.outfits
    .filter((outfit) => isVisible(outfit.id))
    .filter((outfit) => (characters.get(outfit.char).other ? list.others : outfit.groups.some((group) => list.groups.includes(group))))
    .map((outfit) => outfit.id)
}

export const avatars = () => data.outfits.filter((outfit) => outfit.groups.includes('uniform') && isVisible(outfit.id)).map((outfit) => outfit.id)
