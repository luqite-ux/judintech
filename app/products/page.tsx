import { Suspense } from 'react'
import type { Metadata } from 'next'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { getSiteContent, siteContentMetadata } from '@/lib/site-content/site-content'
import { getCategories, getProducts, getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero } from '@/components/site/section-heading'
import { ProductCatalog } from '@/components/site/product-catalog'
import { RfqSection } from '@/components/site/faq-rfq'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/products', 'en')
  const title = scMeta.title ?? 'Product Catalog'
  const description =
    scMeta.description ??
    'Browse woodworking feeder stands, CNC mechanical parts, machined castings, ground steel tubes, aluminum parts and hardware fittings.'
  return {
    title,
    description,
    alternates: { canonical: '/products' },
    openGraph: { title, description, type: 'website', url: '/products' },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export default async function ProductsPage() {
  const [tenant, categories, products, snapshot] = await Promise.all([
    getStorefrontTenant('en'),
    getCategories('en'),
    getProducts('en'),
    getSiteContent('en'),
  ])
  const intro = snapshot?.pages.find((p) => p.path === '/products')?.modules.find((m) => m.type === 'section_intro')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${origin}/` },
    { name: 'Product Catalog', url: `${origin}/products` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow="Product Catalog"
        title={
          typeof intro?.values?.heading === 'string' && intro.values.heading
            ? intro.values.heading
            : 'Seven component series across four families'
        }
        description={
          typeof intro?.values?.subtitle === 'string' && intro.values.subtitle
            ? intro.values.subtitle
            : 'Filter by equipment family or keyword. All components are machined to customer drawings or samples.'
        }
      />
      <section className="border-b border-border bg-background">
        <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-14 text-sm text-muted-foreground">Loading catalog...</div>}>
          <ProductCatalog products={products} categories={categories} />
        </Suspense>
      </section>
      <RfqSection tenant={tenant} />
    </>
  )
}
