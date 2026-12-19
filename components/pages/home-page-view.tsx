import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { verifiedAssets } from '@/lib/engineering-reference'
import { buildAlternates, getLocalizedReference, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import {
  buildFaqPageSchema,
  buildOrganizationAndWebsiteSchema,
  serializeJsonLd,
  siteOriginForDomain,
} from '@/lib/seo-schema'
import { getSiteContent, siteContentMetadata } from '@/lib/site-content/site-content'
import { getArticles, getCategories, getProducts, getStorefrontTenant } from '@/lib/storefront-data'
import { HeroCarousel, type HeroSlideOverride } from '@/components/site/hero-carousel'
import { ThreeMachiningLab } from '@/components/site/three-machining-lab'
import {
  CasesShowcase,
  CategorySpectrum,
  EquipmentWorkshop,
  FeaturedProducts,
  MetricsStrip,
  NewsPreview,
} from '@/components/site/home-sections'
import { SectionHeading } from '@/components/site/section-heading'
import { FaqSection, RfqSection } from '@/components/site/faq-rfq'

export async function buildHomeMetadata(locale: Locale): Promise<Metadata> {
  const [tenant, scMeta] = await Promise.all([
    getStorefrontTenant(locale),
    siteContentMetadata('/', locale),
  ])
  const title = scMeta.title ?? tenant.seoTitle
  const description = scMeta.description ?? tenant.seoDescription
  const alternates = buildAlternates('/', locale)
  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      type: 'website',
      url: alternates.canonical,
      images: [{ url: verifiedAssets.banners[0] }],
    },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function HomePageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const { faqs } = getLocalizedReference(locale)
  const [tenant, categories, products, articles, snapshot] = await Promise.all([
    getStorefrontTenant(locale),
    getCategories(locale),
    getProducts(locale),
    getArticles(locale),
    getSiteContent(locale),
  ])

  const homePage = snapshot?.pages.find((p) => p.path === '/')
  const heroMod = homePage?.modules.find((m) => m.type === 'hero')
  const stageMod = homePage?.modules.find((m) => m.type === 'stage')
  const heroVals = heroMod?.values ?? {}

  const heroOverride: HeroSlideOverride | undefined = heroMod
    ? {
        eyebrow: typeof heroVals.eyebrow === 'string' ? heroVals.eyebrow : undefined,
        title: typeof heroVals.headline === 'string' ? heroVals.headline : undefined,
        copy: typeof heroVals.supporting_copy === 'string' ? heroVals.supporting_copy : undefined,
        cta: typeof heroVals.cta_label === 'string' ? heroVals.cta_label : undefined,
        href: typeof heroVals.cta_href === 'string' ? heroVals.cta_href : undefined,
        image:
          typeof (heroVals.desktop_image as { url?: unknown } | undefined)?.url === 'string'
            ? String((heroVals.desktop_image as { url: string }).url)
            : undefined,
        mobileImage:
          typeof (heroVals.mobile_image as { url?: unknown } | undefined)?.url === 'string'
            ? String((heroVals.mobile_image as { url: string }).url)
            : undefined,
      }
    : undefined

  const origin = siteOriginForDomain(tenant.domain)
  const schemas = [
    buildOrganizationAndWebsiteSchema({
      siteUrl: origin,
      legalName: tenant.legalName,
      brandName: tenant.brandLockup,
      logoUrl: tenant.logoUrl,
      email: tenant.contactEmail,
      telephone: tenant.contactPhone,
      address: {
        streetAddress:
          locale === 'zh'
            ? '南明街道新荷南路99号'
            : 'No. 99 Xinhe South Road, Nanming Subdistrict',
        addressLocality: locale === 'zh' ? '绍兴市新昌县' : 'Xinchang County, Shaoxing',
        addressRegion: locale === 'zh' ? '浙江省' : 'Zhejiang',
        addressCountry: 'CN',
      },
    }),
    buildFaqPageSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))),
  ]

  return (
    <>
      {schemas.map((s, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(s) }}
        />
      ))}
      <HeroCarousel primaryOverride={heroOverride} heroStyles={heroMod?.styles} locale={locale} />
      <ThreeMachiningLab
        heading={typeof stageMod?.values?.heading === 'string' ? stageMod.values.heading : undefined}
        subtitle={typeof stageMod?.values?.subtitle === 'string' ? stageMod.values.subtitle : undefined}
        stageStyles={stageMod?.styles}
        locale={locale}
      />
      <MetricsStrip locale={locale} />
      <CategorySpectrum categories={categories} products={products} locale={locale} />
      <FeaturedProducts products={products} categories={categories} locale={locale} />
      <CasesShowcase locale={locale} />
      <EquipmentWorkshop locale={locale} />
      <section id="quality-inspection-assurance" className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow={ui.homeQcEyebrow}
              title={ui.homeQcTitle}
              description={ui.homeQcDesc}
            />
            <div className="flex flex-wrap gap-3">
              <Link
                href={localizeHref('/quality', locale)}
                className="inline-flex items-center gap-2 border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {ui.homeQcBtnQuality} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href={localizeHref('/about', locale)}
                className="inline-flex items-center gap-2 border border-border bg-background px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {ui.homeQcBtnAbout}
              </Link>
            </div>
          </div>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {ui.homeQcSteps.map((stage) => (
              <li key={stage.step} data-reveal="" className="border-t-2 border-primary pt-5">
                <span className="font-mono text-xs font-semibold text-primary">{stage.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{stage.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stage.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <NewsPreview articles={articles} locale={locale} />
      <FaqSection locale={locale} />
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
