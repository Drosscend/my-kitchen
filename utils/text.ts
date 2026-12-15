/**
 * Case, accents, ligatures and punctuation never count when comparing or
 * searching names.
 */
export function normalizeText(text: string) {
  return text
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * What two spellings of a product share: plurals do not count either, so
 * "Œufs" is "oeuf".
 */
export function productKey(name: string) {
  return normalizeText(name)
    .split(' ')
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, '') : word))
    .join(' ')
}

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function plural(count: number, singular: string) {
  return `${count} ${singular}${count > 1 ? 's' : ''}`
}
