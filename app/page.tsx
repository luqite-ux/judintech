import type { Metadata } from 'next'
import { faqs, verifiedAssets } from '@/lib/engineering-reference'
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
import { LicenseShowcase } from '@/components/site/license-card'
import { SectionHeading } from '@/components/site/section-heading'
import { FaqSection, RfqSection } from '@/components/site/faq-rfq'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const [tenant, scMeta] = await Promise.all([
    getStorefrontTenant('en'),
    siteContentMetadata('/', 'en'),
  ])
  const title = scMeta.title ?? tenant.seoTitle
  const description = scMeta.description ?? tenant.seoDescription
  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      type: 'website',
      url: '/',
      images: [{ url: verifiedAssets.banners[0] }],
    },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export default async function HomePage() {
  const [tenant, categories, products, articles, snapshot] = await Promise.all([
    getStorefrontTenant('en'),
    getCategories('en'),
    getProducts('en'),
    getArticles('en'),
    getSiteContent('en'),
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
        streetAddress: 'No. 99 Xinhe South Road, Nanming Subdistrict',
        addressLocality: 'Xinchang County, Shaoxing',
        addressRegion: 'Zhejiang',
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
      <HeroCarousel primaryOverride={heroOverride} heroStyles={heroMod?.styles} />
      <ThreeMachiningLab
        heading={typeof stageMod?.values?.heading === 'string' ? stageMod.values.heading : undefined}
        subtitle={typeof stageMod?.values?.subtitle === 'string' ? stageMod.values.subtitle : undefined}
        stageStyles={stageMod?.styles}
      />
      <MetricsStrip />
      <CategorySpectrum categories={categories} products={products} />
      <FeaturedProducts products={products} categories={categories} />
      <CasesShowcase />
      <EquipmentWorkshop />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Qualifications"
            title="Registered manufacturer, on the record"
            description="Our business license, shown in full. Select the document to inspect it fullscreen."
          />
          <div className="mt-12">
            <LicenseShowcase tenant={tenant} />
          </div>
        </div>
      </section>
      <NewsPreview articles={articles} />
      <FaqSection />
      <RfqSection tenant={tenant} />
    </>
  )
}
