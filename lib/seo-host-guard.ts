/**
 * B2B storefront canonical domain / *.vercel.app SEO & host guard
 */

export const NON_CANONICAL_ROBOTS_HEADER = 'noindex, nofollow, noarchive'

const EXCLUDED_REDIRECT_PREFIXES = [
  '/api',
  '/admin',
  '/_next',
  '/service-expired',
  '/favicon.ico',
  '/icon',
  '/apple-icon',
]

export function normalizeHost(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null
  const first = raw.split(',')[0]?.trim().toLowerCase() ?? ''
  if (!first) return null
  const withoutProto = first.replace(/^https?:\/\//i, '').split('/')[0]?.split('?')[0]?.split('#')[0] ?? ''
  const bare = withoutProto.replace(/:\d+$/, '').trim()
  if (!bare || /[\s\\*]/.test(bare)) return null
  return bare
}

export function isLocalDevHost(host: string | null | undefined): boolean {
  const h = normalizeHost(host)
  if (!h) return false
  return h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.endsWith('.local') || h.endsWith('.localhost')
}

export function isVercelPreviewHost(host: string | null | undefined): boolean {
  const h = normalizeHost(host)
  return Boolean(h && h.endsWith('.vercel.app'))
}

export function resolveCanonicalFormalHost(rawDomain: string | null | undefined): string | null {
  const h = normalizeHost(rawDomain)
  if (!h || !h.includes('.')) return null
  if (isLocalDevHost(h) || isVercelPreviewHost(h)) return null
  if (/\.(internal|invalid|test|example)$/i.test(h) || h.includes('placeholder')) return null
  return h
}

export function isHostRedirectExcludedPath(pathname: string): boolean {
  const clean = pathname || '/'
  return EXCLUDED_REDIRECT_PREFIXES.some((prefix) => {
    if (clean === prefix) return true
    if (prefix.includes('.')) return clean === prefix
    return clean.startsWith(`${prefix}/`) || (prefix.startsWith('/icon') && clean.startsWith('/icon'))
  })
}

export interface HostSeoInput {
  requestHost: string | null | undefined
  canonicalHost: string | null
  pathname: string
  method?: string
}

export interface HostSeoDecision {
  action: 'allow_index' | 'redirect_permanent' | 'noindex'
  statusCode: 308 | null
  targetHost: string | null
  headers: Record<string, string>
}

export function evaluateHostSeoDecision(input: HostSeoInput): HostSeoDecision {
  const reqHost = normalizeHost(input.requestHost)
  const canonical = resolveCanonicalFormalHost(input.canonicalHost)
  const method = (input.method || 'GET').toUpperCase()
  const excluded = isHostRedirectExcludedPath(input.pathname)

  if (!reqHost || isLocalDevHost(reqHost)) {
    return { action: 'noindex', statusCode: null, targetHost: null, headers: {} }
  }

  if (!canonical) {
    return {
      action: 'noindex',
      statusCode: null,
      targetHost: null,
      headers: {
        'X-Robots-Tag': NON_CANONICAL_ROBOTS_HEADER,
        'Cache-Control': 'private, no-store, max-age=0',
        'CDN-Cache-Control': 'no-store',
        'Vercel-CDN-Cache-Control': 'no-store',
      },
    }
  }

  if (reqHost === canonical) {
    return { action: 'allow_index', statusCode: null, targetHost: canonical, headers: {} }
  }

  if (!excluded && (method === 'GET' || method === 'HEAD')) {
    return {
      action: 'redirect_permanent',
      statusCode: 308,
      targetHost: canonical,
      headers: {
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  }

  return {
    action: 'noindex',
    statusCode: null,
    targetHost: null,
    headers: {
      'X-Robots-Tag': NON_CANONICAL_ROBOTS_HEADER,
      'Cache-Control': 'private, no-store, max-age=0',
      'CDN-Cache-Control': 'no-store',
      'Vercel-CDN-Cache-Control': 'no-store',
    },
  }
}

export function buildHostRobotsRules(input: {
  requestHost: string | null | undefined
  canonicalHost: string | null
  extraDisallow?: string[]
}) {
  const reqHost = normalizeHost(input.requestHost)
  const canonical = resolveCanonicalFormalHost(input.canonicalHost)
  const isNonCanonical = !canonical || !reqHost || isVercelPreviewHost(reqHost) || reqHost !== canonical

  if (isNonCanonical) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    }
  }

  const disallow = Array.from(
    new Set(['/admin/', '/api/', '/thank-you/', '/service-expired', ...(input.extraDisallow ?? [])]),
  )
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow,
      },
    ],
    sitemap: `https://${canonical}/sitemap.xml`,
  }
}

export function clampSeoText(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLength) return clean
  const slice = clean.slice(0, maxLength + 1)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace >= Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : clean.slice(0, maxLength)
  return cut.replace(/[,;:\-–—\s]+$/, '').trim()
}
