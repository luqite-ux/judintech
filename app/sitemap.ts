import type { MetadataRoute } from 'next'
import { getArticles, getProducts, getStorefrontTenant } from '@/lib/storefront-data'
import { siteOriginForDomain } from '@/lib/seo-schema'

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tenant, products, articles] = await Promise.all([
    getStorefrontTenant('en'),
    getProducts('en'),
    getArticles('en'),
  ])
  const origin = siteOriginForDomain(tenant.domain)
  const routes = ['', '/products', '/cases', '/capabilities', '/quality', '/about', '/news', '/contact']

  return [
    ...routes.map((r) => ({ url: `${origin}${r}`, changeFrequency: 'monthly' as const })),
    ...products.map((p) => ({ url: `${origin}/products/${p.slug}`, changeFrequency: 'monthly' as const })),
    ...articles.map((a) => ({ url: `${origin}/news/${a.slug}`, changeFrequency: 'monthly' as const })),
  ]
}
