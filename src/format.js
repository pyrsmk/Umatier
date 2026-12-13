const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const STEPS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
]

export function ago(date) {
  const seconds = (new Date(date).getTime() - Date.now()) / 1000
  const [unit, size] = STEPS.find(([, step]) => Math.abs(seconds) >= step) ?? ['minute', 60]
  return relative.format(Math.round(seconds / size), unit)
}

export const count = (value) => value.toLocaleString('en-US')

const ordinal = new Intl.PluralRules('en-US', { type: 'ordinal' })
const SUFFIXES = { one: 'st', two: 'nd', few: 'rd', other: 'th' }

export function fullDate(date) {
  const day = new Date(date)
  const month = day.toLocaleDateString('en-US', { month: 'long' })
  return `${month} ${day.getDate()}${SUFFIXES[ordinal.select(day.getDate())]}, ${day.getFullYear()}`
}

export const monthYear = (date) => new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

export const enumerate = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : (items[0] ?? ''))

export const plural = (value, word) => `${count(value)} ${word}${value === 1 ? '' : 's'}`
