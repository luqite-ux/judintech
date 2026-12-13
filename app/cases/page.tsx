import type { Metadata } from 'next'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { verifiedAssets } from '@/lib/engineering-reference'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { CaseGrid } from '@/components/site/home-sections'
import { RfqSection } from '@/components/site/faq-rfq'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/cases', 'en')
  return {
    title: scMeta.title ?? 'Non-Standard Machining Cases',
    description:
      scMeta.description ??
      'Custom non-standard CNC plates, bushings and heavy cast iron housings exported to Italian woodworking builders and textile OEMs.',
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export default async function CasesPage() {
  const tenant = await getStorefrontTenant('en')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${origin}/` },
    { name: 'Cases', url: `${origin}/cases` },
  ])
  const exportWarehouse = verifiedAssets.workshop[8] // factory-9
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow="Non-Standard Cases"
        title="Machined from customer drawings and samples"
        description="Beyond catalog series, we run dedicated batches of plates, bushings and heavy cast iron housings for woodworking and textile machinery."
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <CaseGrid headingLevel="h2" priority />
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <SectionHeading
            eyebrow="Export Supply"
            title="Long-term woodworking exports to Italy"
            description="Repeated multi-component dispatches palletized with part references JD179-02 and JD179-05 for woodworking machinery builders, alongside domestic textile equipment supply."
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={exportWarehouse.src}
            alt={exportWarehouse.alt}
            className="aspect-[4/3] w-full object-cover"
            width={1600}
            height={1200}
            loading="lazy"
          />
        </div>
      </section>
      <RfqSection tenant={tenant} />
    </>
  )
}
