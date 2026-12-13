import type { Metadata } from 'next'
import { verifiedAssets } from '@/lib/engineering-reference'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { getSiteContent, siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { EquipmentTable, WorkshopGallery } from '@/components/site/home-sections'
import { RfqSection } from '@/components/site/faq-rfq'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/capabilities', 'en')
  const title = scMeta.title ?? 'Capabilities'
  const description =
    scMeta.description ??
    '1,600 sq m plant with 37 machines: RFCZ20 and H36 CNC lathes, DATAN centers, UK gear cutting and LIZZINI cylindrical grinders.'
  return {
    title,
    description,
    alternates: { canonical: '/capabilities' },
    openGraph: { title, description, type: 'website', url: '/capabilities' },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export default async function CapabilitiesPage() {
  const [tenant, snapshot] = await Promise.all([
    getStorefrontTenant('en'),
    getSiteContent('en'),
  ])
  const intro = snapshot?.pages.find((p) => p.path === '/capabilities')?.modules.find((m) => m.type === 'section_intro')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${origin}/` },
    { name: 'Capabilities', url: `${origin}/capabilities` },
  ])

  // 8 shop-floor equipment/line bays (4x2 balanced grid covering factory-2,3,4,5,6,7,8,11)
  const equipmentFloor = [
    verifiedAssets.workshop[1],
    verifiedAssets.workshop[2],
    verifiedAssets.workshop[3],
    verifiedAssets.workshop[4],
    verifiedAssets.workshop[5],
    verifiedAssets.workshop[6],
    verifiedAssets.workshop[7],
    verifiedAssets.workshop[10],
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow="Capabilities"
        title={
          typeof intro?.values?.heading === 'string' && intro.values.heading
            ? intro.values.heading
            : '1,600 sq m of turning, milling, gear cutting and grinding'
        }
        description={
          typeof intro?.values?.subtitle === 'string' && intro.values.subtitle
            ? intro.values.subtitle
            : '37 machines delivering 300,000-500,000 pieces per month with a standard turnaround of about 45 days.'
        }
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Machine Inventory" title="Equipment schedule" />
          <div className="mt-10">
            <EquipmentTable />
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="On the Floor"
            title="Workshop bays & machining lines"
            description="Every bay inside our Nanming Subdistrict plant — turning, DATAN machining, drilling, LIZZINI grinding and full floor flow."
          />
          <div className="mt-10">
            <WorkshopGallery items={equipmentFloor} headingLevel="h3" layout="grid4" />
          </div>
        </div>
      </section>
      <RfqSection tenant={tenant} />
    </>
  )
}
