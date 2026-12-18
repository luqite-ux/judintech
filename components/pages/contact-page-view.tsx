import type { Metadata } from 'next'
import { buildAlternates, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero } from '@/components/site/section-heading'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildContactMetadata(locale: Locale): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/contact', locale)
  const title = scMeta.title ?? (locale === 'zh' ? '联系我们与获取报价' : 'Contact & Request Quote')
  const description =
    scMeta.description ??
    (locale === 'zh'
      ? '提交工程图纸、材质要求与预计采购数量，直接向久鼎机械工程团队获取定制机加工报价。'
      : 'Send engineering drawings, material grade and target quantity to request a custom machining quotation from JUDINTECH.')
  const alternates = buildAlternates('/contact', locale)
  return {
    title: /judintech/i.test(title) ? { absolute: title } : title,
    description,
    alternates,
    openGraph: { title, description, type: 'website', url: alternates.canonical },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function ContactPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const tenant = await getStorefrontTenant(locale)
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
    { name: ui.contact, url: `${origin}${localizeHref('/contact', locale)}` },
  ])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow={ui.contactHeroEyebrow}
        title={ui.contactHeroTitle}
        description={ui.contactHeroDesc}
      />
      <RfqSection id="contact-rfq-section" tenant={tenant} locale={locale} />
    </>
  )
}
