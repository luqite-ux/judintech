import type { Metadata } from 'next'
import { buildAlternates, getLocalizedReference, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { getSiteContent, siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { resolveSiteTypographyStyle } from '@/components/site/site-typography'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { WorkshopGallery } from '@/components/site/home-sections'
import { LicenseShowcase } from '@/components/site/license-card'
import { RfqSection } from '@/components/site/faq-rfq'
import { cn } from '@/lib/utils'

export async function buildAboutMetadata(locale: Locale): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/about', locale)
  const title = scMeta.title ?? (locale === 'zh' ? '关于我们' : 'About Us')
  const description =
    scMeta.description ??
    (locale === 'zh'
      ? '2014 年成立于浙江新昌，专注为海内外机械设备制造商定制数控送料机支架、轴类、铸件及五金配件。'
      : 'Founded in 2014 in Xinchang, Zhejiang, producing custom CNC feeder stands, shafts, castings and hardware for global machinery builders.')
  const alternates = buildAlternates('/about', locale)
  return {
    title: /judintech|久鼎机械|jiuding/i.test(title) ? { absolute: title } : title,
    description,
    alternates,
    openGraph: { title, description, type: 'website', url: alternates.canonical },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function AboutPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const { workshop } = getLocalizedReference(locale)
  const [tenant, snapshot] = await Promise.all([
    getStorefrontTenant(locale),
    getSiteContent(locale),
  ])
  const intro = snapshot?.pages.find((p) => p.path === '/about')?.modules.find((m) => m.type === 'section_intro')
  const bodySummary =
    typeof intro?.values?.body_summary === 'string' && intro.values.body_summary
      ? intro.values.body_summary
      : locale === 'zh'
        ? '公司拥有 1,600 平方米生产场地，集数控机加工车间、送料机支架装配台与出口打托仓库于一体，长期稳定服务意大利木工机械出口客户与国内纺织机械整机厂。'
        : 'Our 1,600 sq m facility combines a machining workshop, feeder assembly bench and packing warehouse for export pallets. Long-term Italian woodworking customers and domestic textile machinery builders rely on our sample-matched production.'
  const bodyStyle = resolveSiteTypographyStyle(intro?.styles, 'body_summary')
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
    { name: ui.about, url: `${origin}${localizeHref('/about', locale)}` },
  ])
  const plantPhotos = [
    workshop[0],
    workshop[8],
    workshop[9],
    workshop[10],
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow={ui.aboutHeroEyebrow}
        title={
          typeof intro?.values?.heading === 'string' && intro.values.heading
            ? intro.values.heading
            : locale === 'zh'
              ? '始于 2014 年的新昌精密机械加工厂'
              : 'A Xinchang machining plant since 2014'
        }
        description={
          typeof intro?.values?.subtitle === 'string' && intro.values.subtitle
            ? intro.values.subtitle
            : locale === 'zh'
              ? `${tenant.legalName}成立于 ${tenant.foundedLong}，专注制造木工与纺织机械精密数控配件。`
              : `${tenant.legalName} was founded on ${tenant.foundedLong} and manufactures precision CNC components for woodworking and textile equipment.`
        }
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={workshop[0].src} alt={workshop[0].alt} className="aspect-[4/3] w-full object-cover" width={1600} height={1200} loading="eager" fetchPriority="high" />
          <div>
            <SectionHeading
              eyebrow={ui.aboutPlantEyebrow}
              title={ui.aboutPlantTitle}
            />
            <p
              style={bodyStyle}
              className={cn('mt-4 text-base font-normal leading-relaxed text-muted-foreground', bodyStyle && 'hq-typography')}
            >
              {bodySummary}
            </p>
            <dl className="mt-8 divide-y divide-border border-y border-border">
              {[
                [ui.licenseLegalRep, tenant.legalRep],
                [ui.licenseCapital, tenant.capital],
                [ui.licenseFounded, tenant.foundedLong],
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
          <SectionHeading eyebrow={ui.aboutFacilityEyebrow} title={ui.aboutFacilityTitle} />
          <div className="mt-10">
            <WorkshopGallery items={plantPhotos} headingLevel="h3" layout="grid2" />
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={ui.aboutLicenseEyebrow} title={ui.aboutLicenseTitle} />
          <div className="mt-10">
            <LicenseShowcase tenant={tenant} locale={locale} />
          </div>
        </div>
      </section>
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
