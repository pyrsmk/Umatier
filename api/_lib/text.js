export const cleanTitle = (title) => String(title ?? '').replace(/\s+/g, ' ').trim()

export const titleKey = (title) =>
  cleanTitle(title)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

export const validName = (name) => /^[A-Za-z0-9]{3,20}$/.test(name ?? '')
