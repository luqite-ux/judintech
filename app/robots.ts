import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { siteOriginForDomain } from '@/lib/seo-schema'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const h = await headers()
  const host = (h.get('host') || '').toLowerCase()
  const isPreviewHost = host.endsWith('.vercel.app') || host.startsWith('localhost') || host.startsWith('127.0.0.1')
  const tenant = await getStorefrontTenant('en')
  const origin = siteOriginForDomain(tenant.domain)

  if (isPreviewHost) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    }
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/thank-you/', '/service-expired'],
    },
    sitemap: `${origin}/sitemap.xml`,
  }
}
