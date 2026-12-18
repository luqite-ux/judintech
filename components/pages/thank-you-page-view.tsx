import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { PageHero } from '@/components/site/section-heading'
import { getStorefrontTenant } from '@/lib/storefront-data'

export async function ThankYouPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const tenant = await getStorefrontTenant(locale)
  return (
    <>
      <PageHero
        eyebrow={ui.thankYouEyebrow}
        title={ui.thankYouTitle}
        description={ui.thankYouDesc}
      />
      <section className="bg-background py-16 md:py-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="border border-border bg-background p-8">
            <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-semibold">{ui.thankYouNextTitle}</h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {ui.thankYouNextPrefix}
              {tenant.contactAddressShort}
              {ui.thankYouNextMid}
              <a href={tenant.contactEmailHref} className="font-mono font-medium text-foreground hover:text-primary">
                {tenant.contactEmail}
              </a>
              {ui.thankYouNextOrCall}
              <a href={tenant.contactPhoneHref} className="font-mono font-medium text-foreground hover:text-primary">
                {tenant.contactPhone}
              </a>
              {locale === 'zh' ? '。' : '.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={localizeHref('/products', locale)}
                className="inline-flex min-h-11 items-center bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-ink"
              >
                {ui.thankYouCatalogBtn}
              </Link>
              <Link
                href={localizeHref('/cases', locale)}
                className="inline-flex min-h-11 items-center border border-border px-6 text-sm font-semibold hover:border-primary hover:text-primary"
              >
                {ui.thankYouCasesBtn}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
