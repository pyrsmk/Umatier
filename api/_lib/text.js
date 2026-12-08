export { cleanTitle, slugOf, titleKey } from '../../shared/text.js'

export const validName = (name) => /^[A-Za-z0-9]{3,20}$/.test(name ?? '')
