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

/**
 * The item of that name, whatever its case, accents and plural. The very
 * spelling wins over a close one: "Pâté" is not "Pâtes".
 */
export function findByName<TItem extends { name: string }>(
  items: TItem[],
  name: string
): TItem | undefined {
  const key = productKey(name)
  const matches = items.filter((item) => productKey(item.name) === key)
  const spelling = name.trim().toLowerCase()
  return matches.find((item) => item.name.toLowerCase() === spelling) ?? matches[0]
}

/**
 * The product of that name or alias, failing which the longest one the
 * name holds: "Lasagnes maison" are lasagne.
 */
export function recognizeName<TItem extends { name: string; aliases: string[] }>(
  items: TItem[],
  name: string
): TItem | undefined {
  const key = productKey(name)

  return (
    findByName(items, name) ??
    items.find(({ aliases }) => aliases.some((alias) => productKey(alias) === key)) ??
    items
      .filter((item) => ` ${key} `.includes(` ${productKey(item.name)} `))
      .toSorted((a, b) => b.name.length - a.name.length)[0]
  )
}
