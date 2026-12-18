import type { MetadataRoute } from 'next'
import { getArticles, getProducts, getStorefrontTenant } from '@/lib/storefront-data'
import { localizeHref } from '@/lib/i18n'
import { siteOriginForDomain } from '@/lib/seo-schema'

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tenant, products, articles] = await Promise.all([
    getStorefrontTenant('en'),
    getProducts('en'),
    getArticles('en'),
  ])
  const origin = siteOriginForDomain(tenant.domain)
  const hasZh = tenant.supportedLanguages.includes('zh')
  const staticPaths = ['', '/products', '/cases', '/capabilities', '/quality', '/about', '/news', '/contact']
  const allPaths = [
    ...staticPaths,
    ...products.map((p) => `/products/${p.slug}`),
    ...articles.map((a) => `/news/${a.slug}`),
  ]

  const entries: MetadataRoute.Sitemap = []
  for (const p of allPaths) {
    const enPath = p === '' ? '/' : p
    const enUrl = `${origin}${p}`
    const zhUrl = `${origin}${localizeHref(enPath, 'zh')}`
    const alternates = hasZh
      ? {
          languages: {
            en: enUrl,
            'zh-CN': zhUrl,
            'x-default': enUrl,
          },
        }
      : undefined

    entries.push({
      url: enUrl,
      changeFrequency: 'monthly',
      ...(alternates ? { alternates } : {}),
    })
    if (hasZh) {
      entries.push({
        url: zhUrl,
        changeFrequency: 'monthly',
        alternates,
      })
    }
  }

  return entries
}
