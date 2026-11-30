export interface SavedPortfolioItem {
  url: string
  caption?: string
  orientation?: 'portrait' | 'landscape'
}

const PORTFOLIO_START = '[PORTFOLIO_JSON]'
const PORTFOLIO_END = '[/PORTFOLIO_JSON]'
const POSTER_START = '[POSTER_URL]'
const POSTER_END = '[/POSTER_URL]'

function extractTag(text: string, startTag: string, endTag: string): { value: string; rest: string } {
  const s = text.indexOf(startTag)
  const e = text.indexOf(endTag)
  if (s === -1 || e === -1 || e < s) {
    return { value: '', rest: text }
  }
  const value = text.slice(s + startTag.length, e).trim()
  const before = text.slice(0, s).trimEnd()
  const after = text.slice(e + endTag.length).trimStart()
  return { value, rest: [before, after].filter(Boolean).join('\n').trim() }
}

export function parsePortfolioFromDescription(desc?: string | null): {
  cleanDescription: string
  items: SavedPortfolioItem[]
  posterUrl: string
} {
  if (!desc) {
    return { cleanDescription: '', items: [], posterUrl: '' }
  }

  const posterExtracted = extractTag(desc, POSTER_START, POSTER_END)
  const portfolioExtracted = extractTag(posterExtracted.rest, PORTFOLIO_START, PORTFOLIO_END)
  const cleanDescription = portfolioExtracted.rest.trim()

  if (!portfolioExtracted.value) {
    return { cleanDescription, items: [], posterUrl: posterExtracted.value }
  }

  try {
    const parsed = JSON.parse(portfolioExtracted.value)
    if (!Array.isArray(parsed)) {
      return { cleanDescription, items: [], posterUrl: posterExtracted.value }
    }
    const items: SavedPortfolioItem[] = parsed
      .filter((item): item is SavedPortfolioItem => Boolean(item && typeof item.url === 'string' && item.url.trim()))
      .map((item) => ({
        url: item.url.trim(),
        caption: typeof item.caption === 'string' ? item.caption : '',
        orientation: item.orientation === 'landscape' ? 'landscape' : 'portrait'
      }))
    return { cleanDescription, items, posterUrl: posterExtracted.value }
  } catch {
    return { cleanDescription, items: [], posterUrl: posterExtracted.value }
  }
}

export function normalizeProjectUrl(raw?: string | null): string {
  const trimmed = (raw || '').trim()
  if (!trimmed) return ''
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return ''
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(withScheme)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return ''
    return parsed.href
  } catch {
    return ''
  }
}

export function appendPortfolioToDescription(
  baseDesc: string | null | undefined,
  items: SavedPortfolioItem[],
  posterUrl?: string | null
): string | null {
  const parsed = parsePortfolioFromDescription(baseDesc)
  const cleanDescription = parsed.cleanDescription
  const finalPoster = posterUrl === undefined ? parsed.posterUrl : (posterUrl || '').trim()
  const validItems = items.filter((item) => item.url && item.url.trim())

  const parts: string[] = []
  if (cleanDescription) parts.push(cleanDescription)
  if (finalPoster) parts.push(`${POSTER_START}${finalPoster}${POSTER_END}`)
  if (validItems.length > 0) {
    parts.push(
      `${PORTFOLIO_START}${JSON.stringify(
        validItems.map((item) => ({
          url: item.url.trim(),
          caption: item.caption?.trim() || '',
          orientation: item.orientation === 'landscape' ? 'landscape' : 'portrait'
        }))
      )}${PORTFOLIO_END}`
    )
  }

  return parts.length > 0 ? parts.join('\n\n') : null
}
