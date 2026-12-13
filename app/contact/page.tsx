import type { Metadata } from 'next'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero } from '@/components/site/section-heading'
import { RfqSection } from '@/components/site/faq-rfq'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/contact', 'en')
  const title = scMeta.title ?? 'Contact & Request Quote'
  const description =
    scMeta.description ??
    'Send engineering drawings, material grade and target quantity to request a custom machining quotation from JUDINTECH.'
  return {
    title,
    description,
    alternates: { canonical: '/contact' },
    openGraph: { title, description, type: 'website', url: '/contact' },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export default async function ContactPage() {
  const tenant = await getStorefrontTenant('en')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${origin}/` },
    { name: 'Contact', url: `${origin}/contact` },
  ])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow="Contact"
        title="Direct engineering contact"
        description="Send part details, drawing status and estimated quantity. No sales middlemen."
      />
      <RfqSection id="contact-rfq-section" tenant={tenant} />
    </>
  )
}
