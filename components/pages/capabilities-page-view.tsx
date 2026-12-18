import type { Metadata } from 'next'
import { buildAlternates, getLocalizedReference, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { getSiteContent, siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { EquipmentTable, WorkshopGallery } from '@/components/site/home-sections'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildCapabilitiesMetadata(locale: Locale): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/capabilities', locale)
  const title = scMeta.title ?? (locale === 'zh' ? '生产能力' : 'Capabilities')
  const description =
    scMeta.description ??
    (locale === 'zh'
      ? '1,600 平方米工厂配备 37 台加工设备：RFCZ20 与 H36 数控车床、DATAN 加工中心、英国滚齿机与意大利 LIZZINI 外圆磨床。'
      : '1,600 sq m plant with 37 machines: RFCZ20 and H36 CNC lathes, DATAN centers, UK gear cutting and LIZZINI cylindrical grinders.')
  const alternates = buildAlternates('/capabilities', locale)
  return {
    title: /judintech/i.test(title) ? { absolute: title } : title,
    description,
    alternates,
    openGraph: { title, description, type: 'website', url: alternates.canonical },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function CapabilitiesPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const { workshop } = getLocalizedReference(locale)
  const [tenant, snapshot] = await Promise.all([
    getStorefrontTenant(locale),
    getSiteContent(locale),
  ])
  const intro = snapshot?.pages.find((p) => p.path === '/capabilities')?.modules.find((m) => m.type === 'section_intro')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
    { name: ui.capabilities, url: `${origin}${localizeHref('/capabilities', locale)}` },
  ])

  const equipmentFloor = [
    workshop[1],
    workshop[2],
    workshop[3],
    workshop[4],
    workshop[5],
    workshop[6],
    workshop[7],
    workshop[10],
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow={ui.capHeroEyebrow}
        title={
          typeof intro?.values?.heading === 'string' && intro.values.heading
            ? intro.values.heading
            : locale === 'zh'
              ? '1,600 平方米车、铣、滚齿与磨削一体化车间'
              : '1,600 sq m of turning, milling, gear cutting and grinding'
        }
        description={
          typeof intro?.values?.subtitle === 'string' && intro.values.subtitle
            ? intro.values.subtitle
            : locale === 'zh'
              ? '37 台加工设备，月产能 30 万–50 万件，常规生产交期约 45 天。'
              : '37 machines delivering 300,000-500,000 pieces per month with a standard turnaround of about 45 days.'
        }
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={ui.capInventoryEyebrow} title={ui.capInventoryTitle} />
          <div className="mt-10">
            <EquipmentTable locale={locale} />
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={ui.capFloorEyebrow}
            title={ui.capFloorTitle}
            description={ui.capFloorDesc}
          />
          <div className="mt-10">
            <WorkshopGallery items={equipmentFloor} headingLevel="h3" layout="grid4" />
          </div>
        </div>
      </section>
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
