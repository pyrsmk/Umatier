export function spread(pool) {
  const croppedOn = (crop) => pool.filter((item) => item.crop === crop)
  const whole = croppedOn('none')
  if (whole.length >= 3) return whole.slice(0, 3)
  const taken = new Set()
  const take = (...candidates) => {
    const found = candidates.flat().find((item) => !taken.has(item.id))
    if (found) taken.add(found.id)
    return found
  }
  let left = take(croppedOn('left'))
  let right = take(croppedOn('right'))
  const middle = take(whole, pool)
  left ??= take(whole, pool)
  right ??= take(whole, pool)
  return [left, middle, right]
}
