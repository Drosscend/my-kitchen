import uFuzzy from '@leeoniya/ufuzzy'
import { normalizeText } from '#utils/text'

const exact = new uFuzzy({ interLft: 1 })
const tolerant = new uFuzzy({ interLft: 1, intraMode: 1, intraSlice: [0, Infinity] })

/**
 * The items whose texts hold every word of the query, best match first.
 * Accents, case, punctuation and missing spaces never matter; one typo per
 * word is accepted only when nothing matches exactly.
 */
export function search<TItem>(items: TItem[], query: string, textsOf: (item: TItem) => string[]) {
  const needle = normalizeText(query)

  if (!needle) {
    return items
  }

  const haystack = items.map((item) => {
    const texts = textsOf(item).map(normalizeText)
    return [...new Set(texts.flatMap((text) => [text, text.replaceAll(' ', '')]))].join(' ')
  })

  for (const matcher of [exact, tolerant]) {
    const [, info, order] = matcher.search(haystack, needle, 4, Infinity)

    if (info && order.length > 0) {
      return order.map((index) => items[info.idx[index]])
    }
  }

  return []
}
