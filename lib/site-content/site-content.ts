import 'server-only'
import { cache } from 'react'
import { cookies, draftMode } from 'next/headers'
import { loadSiteSnapshot, type AdapterConfig } from './transport'
import { PREVIEW_COOKIE } from './preview-protection'

export { PREVIEW_COOKIE }

async function readPreviewSession(): Promise<string | null> {
  try {
    const { isEnabled } = await draftMode()
    if (!isEnabled) return null
    return (await cookies()).get(PREVIEW_COOKIE)?.value ?? null
  } catch {
    return null
  }
}

export const isSitePreviewEnabled = cache(async (): Promise<boolean> =>
  Boolean(await readPreviewSession()),
)

export function adapterConfig(): AdapterConfig {
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL?.trim() || 'https://admin.globle-trade.com'
  const tenantId = process.env.NEXT_PUBLIC_TENANT_ID?.trim()
  const domain = process.env.SITE_CONTENT_DOMAIN?.trim()
  const integrationKey = process.env.SITE_CONTENT_INTEGRATION_KEY?.trim()
  if (!tenantId || !domain || !integrationKey) {
    throw new Error('Site content adapter is not configured')
  }
  return { adminUrl, tenantId, domain, integrationKey }
}

export const getSiteContent = cache(async (locale: string) => {
  const session = await readPreviewSession()
  try {
    return await loadSiteSnapshot(adapterConfig(), locale, session)
  } catch (err) {
    // Re-throw on active preview so expired/denied preview never masquerades as public site
    if (session) throw err
    return null
  }
})

export async function siteContentMetadata(path: string, locale: string) {
  const snapshot = await getSiteContent(locale)
  const page = snapshot?.pages.find((p) => p.path === path)
  const seo = page?.modules.find((m) => m.type === 'seo')?.values
  const preview = await isSitePreviewEnabled()
  return {
    ...(typeof seo?.title === 'string' && seo.title ? { title: seo.title } : {}),
    ...(typeof seo?.description === 'string' && seo.description ? { description: seo.description } : {}),
    ...(preview ? { robots: { index: false, follow: false } } : {}),
  }
}
