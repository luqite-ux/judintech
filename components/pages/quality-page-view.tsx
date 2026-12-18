import type { Metadata } from 'next'
import { buildAlternates, getLocalizedReference, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { WorkshopGallery } from '@/components/site/home-sections'
import { LicenseShowcase } from '@/components/site/license-card'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildQualityMetadata(locale: Locale): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/quality', locale)
  const title = scMeta.title ?? (locale === 'zh' ? '品质与资质' : 'Quality & License')
  const description =
    scMeta.description ??
    (locale === 'zh'
      ? '来料检验、工序过程核验、按样出货检验流程，以及公开可查的企业营业执照信息。'
      : 'Incoming material check, in-process verification, sample-matched outgoing inspection and official company business license.')
  const alternates = buildAlternates('/quality', locale)
  return {
    title: /judintech/i.test(title) ? { absolute: title } : title,
    description,
    alternates,
    openGraph: { title, description, type: 'website', url: alternates.canonical },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function QualityPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const { workshop } = getLocalizedReference(locale)
  const tenant = await getStorefrontTenant(locale)
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
    { name: ui.quality, url: `${origin}${localizeHref('/quality', locale)}` },
  ])
  const qcPhotos = [
    workshop[4],
    workshop[9],
    workshop[8],
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow={ui.qualityHeroEyebrow}
        title={ui.qualityHeroTitle}
        description={ui.qualityHeroDesc}
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={ui.aboutLicenseEyebrow} title={ui.qualityLicenseTitle} />
          <div className="mt-10">
            <LicenseShowcase tenant={tenant} priority locale={locale} />
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={ui.qualityFlowEyebrow} title={ui.qualityFlowTitle} />
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {ui.qualityFlow.map((f, i) => (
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
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
