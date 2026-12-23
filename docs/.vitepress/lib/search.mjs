/**
 * Tokenizer for the built-in VitePress local search (MiniSearch).
 *
 * MiniSearch's default tokenizer only splits on whitespace and punctuation, so
 * unspaced Chinese sentences become single tokens and a query like “排错”
 * matches nothing. We therefore index:
 *   - every CJK character as a unigram (supports one-character queries), and
 *   - every adjacent pair of CJK characters as a bigram (supports multi-character
 *     words without needing a Chinese dictionary), plus
 *   - latin / digit words, lower-cased, so “Python” and “markdown” still work.
 *
 * The same function is used for indexing and for the query, as MiniSearch requires.
 */
export function tokenizeForSearch(text) {
  // VitePress serializes this function with toString() and revives it in the
  // browser via `new Function`, so it must stay fully self-contained: no
  // module-level constants, imports or closure references.
  const CJK_RUN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/gu
  const LATIN_WORD = /[a-z0-9]+/g
  const value = String(text ?? '')
  const tokens = []

  for (const run of value.match(CJK_RUN) ?? []) {
    const chars = Array.from(run)
    tokens.push(...chars)
    for (let i = 0; i < chars.length - 1; i += 1) {
      tokens.push(chars[i] + chars[i + 1])
    }
  }

  for (const word of value.replace(CJK_RUN, ' ').toLowerCase().match(LATIN_WORD) ?? []) {
    tokens.push(word)
  }

  return tokens
}
