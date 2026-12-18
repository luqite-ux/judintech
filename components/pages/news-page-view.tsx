import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { buildAlternates, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getArticles, getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero } from '@/components/site/section-heading'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildNewsMetadata(locale: Locale): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/news', locale)
  const title = scMeta.title ?? (locale === 'zh' ? '公司动态' : 'Company News')
  const description =
    scMeta.description ??
    (locale === 'zh'
      ? '新昌县久鼎机械有限公司的生产动态、设备能力更新与机加工工艺资讯。'
      : 'Manufacturing notes, capability updates and engineering articles from Xinchang County Jiuding Machinery Co., Ltd.')
  const alternates = buildAlternates('/news', locale)
  return {
    title: /judintech/i.test(title) ? { absolute: title } : title,
    description,
    alternates,
    openGraph: { title, description, type: 'website', url: alternates.canonical },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export async function NewsPageView({ locale }: { locale: Locale }) {
  const ui = getUiText(locale)
  const [tenant, articles] = await Promise.all([
    getStorefrontTenant(locale),
    getArticles(locale),
  ])
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
    { name: ui.news, url: `${origin}${localizeHref('/news', locale)}` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero
        eyebrow={ui.newsEyebrow}
        title={ui.newsTitle}
        description={articles.length > 0 ? ui.newsDescHasArticles : ui.newsDescEmpty}
      />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          {articles.length === 0 ? (
            <div className="border border-dashed border-border p-10 text-center">
              <h2 className="text-xl font-semibold">{ui.noArticlesTitle}</h2>
              <p className="mx-auto mt-2 max-w-md text-base text-muted-foreground">
                {ui.noArticlesDesc}
              </p>
              <Link href={localizeHref('/contact', locale)} className="mt-6 inline-flex bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-ink">
                {ui.contactEngineering}
              </Link>
            </div>
          ) : (
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <li key={a.id} className="h-full">
                  <article className="flex h-full flex-col border border-border bg-background p-6">
                    {a.featuredImage && (
                      <Link href={localizeHref(`/news/${a.slug}`, locale)} className="mb-4 block overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={a.featuredImage}
                          alt={a.title}
                          className="aspect-[16/10] w-full object-cover"
                          loading="lazy"
                        />
                      </Link>
                    )}
                    <div className="flex flex-1 flex-col">
                      <h2 className="line-clamp-2 text-lg font-semibold leading-snug">
                        <Link href={localizeHref(`/news/${a.slug}`, locale)} className="hover:text-primary">
                          {a.title}
                        </Link>
                      </h2>
                      {a.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {a.excerpt}
                        </p>
                      )}
                      <Link
                        href={localizeHref(`/news/${a.slug}`, locale)}
                        className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-primary hover:underline"
                      >
                        {ui.readArticle} <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
