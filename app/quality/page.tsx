import type { Metadata } from 'next'
import { verifiedAssets } from '@/lib/engineering-reference'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { WorkshopGallery } from '@/components/site/home-sections'
import { LicenseShowcase } from '@/components/site/license-card'
import { RfqSection } from '@/components/site/faq-rfq'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/quality', 'en')
  const title = scMeta.title ?? 'Quality & License'
  const description =
    scMeta.description ??
    'Incoming material check, in-process verification, sample-matched outgoing inspection and official company business license.'
  return {
    title,
    description,
    alternates: { canonical: '/quality' },
    openGraph: { title, description, type: 'website', url: '/quality' },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

const flow = [
  { title: 'Incoming inspection', text: 'Raw bars, tubes and castings are checked against the order before they enter machining.' },
  { title: 'In-process checks', text: 'Operators verify dimensions and surface finish at each turning, milling and grinding stage.' },
  { title: 'Sample-matched outgoing QC', text: 'Finished parts and assemblies are compared directly with the approved drawing or sample before packing.' },
]

export default async function QualityPage() {
  const tenant = await getStorefrontTenant('en')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${origin}/` },
    { name: 'Quality', url: `${origin}/quality` },
  ])
  const qcPhotos = [
    verifiedAssets.workshop[4], // factory-5: boring & QC station
    verifiedAssets.workshop[9], // factory-10: feeder stand clamping test bench
    verifiedAssets.workshop[8], // factory-9: export palletizing
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow="Quality"
        title="Checked at every stage, matched to your sample"
        description="A three-step inspection flow and a registered business license you can inspect in full."
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Business License" title="Registered manufacturer" />
          <div className="mt-10">
            <LicenseShowcase tenant={tenant} priority />
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Inspection Flow" title="From incoming material to outgoing pallet" />
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {flow.map((f, i) => (
              <li key={f.title} className="border-t-2 border-primary pt-4">
                <span className="font-mono text-sm text-primary">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{f.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14">
            <WorkshopGallery items={qcPhotos} headingLevel="h3" layout="grid3" />
          </div>
        </div>
      </section>
      <RfqSection tenant={tenant} />
    </>
  )
}
