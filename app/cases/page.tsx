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
  const title = scMeta.title ?? 'Non-Standard Machining Cases'
  const description =
    scMeta.description ??
    'Custom non-standard CNC plates, bushings and heavy cast iron housings exported to Italian woodworking builders and textile OEMs.'
  return {
    title,
    description,
    alternates: { canonical: '/cases' },
    openGraph: { title, description, type: 'website', url: '/cases' },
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
          <SectionHeading
            eyebrow="Customer Markets & Delivery"
            title="Serving Italian woodworking OEMs and domestic textile builders"
            description="Long-term repeat manufacturing partnerships backed by 37 CNC/grinding machines, 300K-500K pcs monthly output, and >98% historical on-time delivery."
          />
          <div className="mt-10 grid gap-6 border border-border bg-background p-6 sm:p-8 lg:grid-cols-3">
            <div className="border-t-2 border-primary pt-3">
              <p className="font-mono text-xs text-primary">01 · ITALY WOODWORKING EXPORT</p>
              <h2 className="mt-2 text-lg font-semibold">Feeder Stands & Precision Shafts</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Multi-axis articulated feeder assemblies and hard-chrome columns palletized for European woodworking equipment lines (JD179-02 / JD179-05).
              </p>
            </div>
            <div className="border-t-2 border-primary pt-3">
              <p className="font-mono text-xs text-primary">02 · DOMESTIC TEXTILE OEM</p>
              <h2 className="mt-2 text-lg font-semibold">Castings, Gears & Ground Tubes</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                CNC turned stepped shafts, sprockets, bearing housings and LIZZINI-ground tubes built for continuous domestic textile machinery assembly.
              </p>
            </div>
            <div className="border-t-2 border-primary pt-3">
              <p className="font-mono text-xs text-primary">03 · NON-STANDARD REPEATABILITY</p>
              <h2 className="mt-2 text-lg font-semibold">Drawing & Physical Sample Matching</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Outgoing batches are checked directly against signed customer drawings or approved physical samples before export wrapping.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Case Assemblies"
            title="Non-standard parts built in production batches"
            description="Dedicated non-standard plates, machined blocks and cast iron housings from our Xinchang workshop."
          />
          <div className="mt-12">
            <CaseGrid headingLevel="h3" />
          </div>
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
