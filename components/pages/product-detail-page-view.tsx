import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { buildAlternates, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import {
  buildB2BProductSchema,
  buildBreadcrumbSchema,
  serializeJsonLd,
  siteOriginForDomain,
} from '@/lib/seo-schema'
import { clampSeoText } from '@/lib/seo-host-guard'
import { getCategories, getProductBySlug, getStorefrontTenant } from '@/lib/storefront-data'
import { AddToQuoteButton } from '@/components/site/product-card'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildProductDetailMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const p = await getProductBySlug(slug, locale)
  if (!p) return { title: locale === 'zh' ? '产品详情' : 'Product' }
  const title = clampSeoText(p.name, 52)
  const description = clampSeoText(p.description, 155)
  const alternates = buildAlternates(`/products/${p.slug}`, locale)
  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      type: 'website',
      url: alternates.canonical,
      ...(p.image ? { images: [{ url: p.image }] } : {}),
    },
  }
}

export async function ProductDetailPageView({ slug, locale }: { slug: string; locale: Locale }) {
  const ui = getUiText(locale)
  const [tenant, categories, p] = await Promise.all([
    getStorefrontTenant(locale),
    getCategories(locale),
    getProductBySlug(slug, locale),
  ])
  if (!p) notFound()
  const cat = categories.find((c) => c.slug === p.category)
  const origin = siteOriginForDomain(tenant.domain)
  const productUrl = `${origin}${localizeHref(`/products/${p.slug}`, locale)}`

  const schemas = [
    buildBreadcrumbSchema([
      { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
      { name: ui.products, url: `${origin}${localizeHref('/products', locale)}` },
      { name: p.name, url: productUrl },
    ]),
    buildB2BProductSchema({
      name: p.name,
      sku: p.model || p.slug.toUpperCase(),
      url: productUrl,
      image: p.image,
      brandName: tenant.brandLockup,
      manufacturerName: tenant.legalName,
      description: p.overview || p.description,
      category: cat?.name || p.category,
      additionalProperty: p.specs.map(([name, value]) => ({ name, value })),
    }),
  ]

  return (
    <>
      {schemas.map((s, idx) => (
        <script key={idx} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(s) }} />
      ))}
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
          <Link href={localizeHref('/products', locale)} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden /> {ui.allProductSeries}
          </Link>
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={p.name} className="aspect-square w-full object-contain" width={1400} height={1400} loading="eager" fetchPriority="high" />
            <div>
              <p className="font-mono text-xs text-primary">{cat?.name ?? p.category}</p>
              <h1 className="mt-3 text-balance text-3xl font-semibold leading-tight md:text-4xl">{p.name}</h1>
              {p.model && (
                <p className="mt-2 font-mono text-xs text-muted-foreground">
                  {ui.seriesRef}
                  {p.model}
                </p>
              )}
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">{p.overview || p.description}</p>
              <dl className="mt-8 divide-y divide-border border-y border-border">
                {p.specs.map(([label, value]) => (
                  <div key={label} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]">
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="text-base">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap gap-4">
                <AddToQuoteButton product={p} className="px-5 py-3" locale={locale} />
                <a
                  href="#rfq-inquiry"
                  className="inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-ink"
                >
                  {ui.requestQuotation} <ArrowRight className="size-4" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <h2 className="text-lg font-semibold">{ui.typicalApplications}</h2>
            <ul className="mt-4 flex flex-col gap-3 text-base text-muted-foreground">
              {p.applications.map((a) => (
                <li key={a} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 bg-accent" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-semibold">{ui.manufacturingHighlights}</h2>
            <ul className="mt-4 flex flex-col gap-3 text-base text-muted-foreground">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 bg-accent" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-semibold">{ui.engineeringAdvantages}</h2>
            <ul className="mt-4 flex flex-col gap-3 text-base text-muted-foreground">
              {p.advantages.map((adv) => (
                <li key={adv} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 bg-accent" />
                  {adv}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
