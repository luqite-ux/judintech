import { Suspense } from 'react'
import type { Metadata } from 'next'
import { buildAlternates, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { getSiteContent, siteContentMetadata } from '@/lib/site-content/site-content'
import { getCategories, getProducts, getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero } from '@/components/site/section-heading'
import { ProductCatalog } from '@/components/site/product-catalog'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildProductsMetadata(locale: Locale): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/products', locale)
  const title = scMeta.title ?? (locale === 'zh' ? '产品中心' : 'Product Catalog')
  const description =
    scMeta.description ??
    (locale === 'zh'
      ? '浏览木工送料机支架、数控机械配件、机加工铸件、外圆磨钢管、铝合金零件与定制五金配件。'
      : 'Browse woodworking feeder stands, CNC mechanical parts, machined castings, ground steel tubes, aluminum parts and hardware fittings.')
  const alternates = buildAlternates('/products', locale)
  return {
    title: /judintech/i.test(title) ? { absolute: title } : title,
    description,
    alternates,
    openGraph: { title, description, type: 'website', url: alternates.canonical },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function ProductsPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const [tenant, categories, products, snapshot] = await Promise.all([
    getStorefrontTenant(locale),
    getCategories(locale),
    getProducts(locale),
    getSiteContent(locale),
  ])
  const intro = snapshot?.pages.find((p) => p.path === '/products')?.modules.find((m) => m.type === 'section_intro')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
    { name: ui.products, url: `${origin}${localizeHref('/products', locale)}` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow={ui.products}
        title={
          typeof intro?.values?.heading === 'string' && intro.values.heading
            ? intro.values.heading
            : locale === 'zh'
              ? '四大产品类别，七大精密机加工系列'
              : 'Seven component series across four families'
        }
        description={
          typeof intro?.values?.subtitle === 'string' && intro.values.subtitle
            ? intro.values.subtitle
            : locale === 'zh'
              ? '按设备类别或关键词筛选。全部零件均支持按客户图纸或实物样品定制加工。'
              : 'Filter by equipment family or keyword. All components are machined to customer drawings or samples.'
        }
      />
      <section className="border-b border-border bg-background">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-14 text-sm text-muted-foreground">
              {locale === 'zh' ? '正在加载产品目录…' : 'Loading catalog...'}
            </div>
          }
        >
          <ProductCatalog products={products} categories={categories} locale={locale} />
        </Suspense>
      </section>
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
