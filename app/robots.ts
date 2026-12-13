import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { buildHostRobotsRules } from '@/lib/seo-host-guard'
import { getStorefrontTenant } from '@/lib/storefront-data'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const h = await headers()
  const host = (h.get('x-forwarded-host') || h.get('host') || '').toLowerCase()
  const tenant = await getStorefrontTenant('en')

  return buildHostRobotsRules({
    requestHost: host,
    canonicalHost: tenant.domain,
  })
}
