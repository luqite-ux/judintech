import type { Metadata } from 'next'
import { buildAlternates, getLocalizedReference, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero, SectionHeading } from '@/components/site/section-heading'
import { CaseGrid } from '@/components/site/home-sections'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildCasesMetadata(locale: Locale): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/cases', locale)
  const title = scMeta.title ?? (locale === 'zh' ? '非标机加工案例' : 'Non-Standard Machining Cases')
  const description =
    scMeta.description ??
    (locale === 'zh'
      ? '面向意大利木工机械出口与国内纺织机械整机厂的定制非标数控板件、衬套及重型铸铁箱体案例。'
      : 'Custom non-standard CNC plates, bushings and heavy cast iron housings exported to Italian woodworking builders and textile OEMs.')
  const alternates = buildAlternates('/cases', locale)
  return {
    title: /judintech/i.test(title) ? { absolute: title } : title,
    description,
    alternates,
    openGraph: { title, description, type: 'website', url: alternates.canonical },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function CasesPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const { workshop } = getLocalizedReference(locale)
  const tenant = await getStorefrontTenant(locale)
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
    { name: ui.cases, url: `${origin}${localizeHref('/cases', locale)}` },
  ])
  const exportWarehouse = workshop[8]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow={ui.casesHeroEyebrow}
        title={ui.casesHeroTitle}
        description={ui.casesHeroDesc}
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={ui.casesMarketsEyebrow}
            title={ui.casesMarketsTitle}
            description={ui.casesMarketsDesc}
          />
          <div className="mt-10 grid gap-6 border border-border bg-background p-6 sm:p-8 lg:grid-cols-3">
            {ui.casesMarketsCards.map((card) => (
              <div key={card.tag} className="border-t-2 border-primary pt-3">
                <p className="font-mono text-xs text-primary">{card.tag}</p>
                <h2 className="mt-2 text-lg font-semibold">{card.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={ui.casesAssembliesEyebrow}
            title={ui.casesAssembliesTitle}
            description={ui.casesAssembliesDesc}
          />
          <div className="mt-12">
            <CaseGrid headingLevel="h3" locale={locale} />
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <SectionHeading
            eyebrow={ui.casesExportEyebrow}
            title={ui.casesExportTitle}
            description={ui.casesExportDesc}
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
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
