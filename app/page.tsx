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
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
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
      <section id="quality-inspection-assurance" className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Quality Control"
              title="Three-stage inspection matched to your approved sample"
              description="Every machining run follows incoming material checks, stage-by-stage shop verification, and sample-matched outgoing inspection before export palletizing."
            />
            <div className="flex flex-wrap gap-3">
              <Link
                href="/quality"
                className="inline-flex items-center gap-2 border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Quality &amp; qualifications <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 border border-border bg-background px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Company profile
              </Link>
            </div>
          </div>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Incoming material check',
                text: 'Steel bars, seamless tubes, castings, and aluminum stock are checked against order material grades before entering CNC turning or milling.',
              },
              {
                step: '02',
                title: 'In-process stage verification',
                text: 'Machinists verify key bores, threads, chamfers, and surface finish between turning, milling, gear cutting, and LIZZINI cylindrical grinding.',
              },
              {
                step: '03',
                title: 'Sample-matched outgoing QC',
                text: 'Finished mechanical parts and woodworking feeder assemblies are verified directly against customer drawings or signed reference samples prior to export packing.',
              },
            ].map((stage) => (
              <li key={stage.step} data-reveal="" className="border-t-2 border-primary pt-5">
                <span className="font-mono text-xs font-semibold text-primary">{stage.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{stage.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stage.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <NewsPreview articles={articles} />
      <FaqSection />
      <RfqSection tenant={tenant} />
    </>
  )
}
