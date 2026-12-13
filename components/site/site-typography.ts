import type { CSSProperties } from 'react'
import { siteTypographyStyle } from '@/lib/site-content/typography'

export const SITE_FONT_MAP: Record<string, string> = {
  'site-sans': "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif",
}

export function resolveSiteTypographyStyle(
  styles: unknown,
  pathKey: string,
): CSSProperties | undefined {
  return siteTypographyStyle(styles, pathKey, SITE_FONT_MAP)
}
