import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { PageHero } from '@/components/site/section-heading'
import { getStorefrontTenant } from '@/lib/storefront-data'

export const metadata: Metadata = {
  title: 'Inquiry Received',
  description: 'Engineering quote request confirmation from Xinchang County Jiuding Machinery Co., Ltd.',
  robots: { index: false, follow: false },
}

export default async function ThankYouPage() {
  const tenant = await getStorefrontTenant('en')
  return (
    <>
      <PageHero
        eyebrow="Engineering Inquiries"
        title="Your quote request is received"
        description="Our machining engineers review engineering drawings, 3D CAD models, sample tolerances and delivery timelines directly at our Xinchang facility."
      />
      <section className="bg-background py-16 md:py-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="border border-border bg-background p-8">
            <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-semibold">Next steps for quotation & sampling</h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              Our engineering desk at {tenant.contactAddressShort} will follow up regarding material specifications, machining fixtures and our standard ~45-day production schedule. For immediate assistance, email{' '}
              <a href={tenant.contactEmailHref} className="font-mono font-medium text-foreground hover:text-primary">
                {tenant.contactEmail}
              </a>{' '}
              or call{' '}
              <a href={tenant.contactPhoneHref} className="font-mono font-medium text-foreground hover:text-primary">
                {tenant.contactPhone}
              </a>
              .
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex min-h-11 items-center bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-ink"
              >
                Browse Product Catalog
              </Link>
              <Link
                href="/cases"
                className="inline-flex min-h-11 items-center border border-border px-6 text-sm font-semibold hover:border-primary hover:text-primary"
              >
                View Machining Cases
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
