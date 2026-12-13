import type { Metadata } from 'next'
import { verifiedAssets } from '@/lib/engineering-reference'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { getSiteContent, siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { resolveSiteTypographyStyle } from '@/components/site/site-typography'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { WorkshopGallery } from '@/components/site/home-sections'
import { LicenseShowcase } from '@/components/site/license-card'
import { RfqSection } from '@/components/site/faq-rfq'
import { cn } from '@/lib/utils'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/about', 'en')
  const title = scMeta.title ?? 'About Us'
  const description =
    scMeta.description ??
    'Founded in 2014 in Xinchang, Zhejiang, producing custom CNC feeder stands, shafts, castings and hardware for global machinery builders.'
  return {
    title,
    description,
    alternates: { canonical: '/about' },
    openGraph: { title, description, type: 'website', url: '/about' },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export default async function AboutPage() {
  const [tenant, snapshot] = await Promise.all([
    getStorefrontTenant('en'),
    getSiteContent('en'),
  ])
  const intro = snapshot?.pages.find((p) => p.path === '/about')?.modules.find((m) => m.type === 'section_intro')
  const bodySummary =
    typeof intro?.values?.body_summary === 'string' && intro.values.body_summary
      ? intro.values.body_summary
      : 'Our 1,600 sq m facility combines a machining workshop, feeder assembly bench and packing warehouse for export pallets. Long-term Italian woodworking customers and domestic textile machinery builders rely on our sample-matched production.'
  const bodyStyle = resolveSiteTypographyStyle(intro?.styles, 'body_summary')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${origin}/` },
    { name: 'About', url: `${origin}/about` },
  ])
  const plantPhotos = [
    verifiedAssets.workshop[0], // factory-1: Plant gatehouse
    verifiedAssets.workshop[8], // factory-9: Export warehouse
    verifiedAssets.workshop[9], // factory-10: Feeder assembly bench
    verifiedAssets.workshop[10], // factory-11: Main floor overview
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow="About JUDINTECH"
        title={
          typeof intro?.values?.heading === 'string' && intro.values.heading
            ? intro.values.heading
            : 'A Xinchang machining plant since 2014'
        }
        description={
          typeof intro?.values?.subtitle === 'string' && intro.values.subtitle
            ? intro.values.subtitle
            : `${tenant.legalName} was founded on ${tenant.foundedLong} and manufactures precision CNC components for woodworking and textile equipment.`
        }
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={verifiedAssets.workshop[0].src} alt={verifiedAssets.workshop[0].alt} className="aspect-[4/3] w-full object-cover" width={1600} height={1200} loading="eager" fetchPriority="high" />
          <div>
            <SectionHeading
              eyebrow="Plant"
              title="Workshop and warehouse in Nanming Subdistrict"
            />
            <p
              style={bodyStyle}
              className={cn('mt-4 text-base font-normal leading-relaxed text-muted-foreground', bodyStyle && 'hq-typography')}
            >
              {bodySummary}
            </p>
            <dl className="mt-8 divide-y divide-border border-y border-border">
              {[
                ['Legal Representative', tenant.legalRep],
                ['Registered Capital', tenant.capital],
                ['Founded', tenant.foundedLong],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]">
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className="text-base">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Facility Views" title="From gatehouse to export dispatch" />
          <div className="mt-10">
            <WorkshopGallery items={plantPhotos} headingLevel="h3" layout="grid2" />
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Business License" title="Company registration" />
          <div className="mt-10">
            <LicenseShowcase tenant={tenant} />
          </div>
        </div>
      </section>
      <RfqSection tenant={tenant} />
    </>
  )
}
