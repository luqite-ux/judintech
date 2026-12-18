import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import { buildAlternates, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  serializeJsonLd,
  siteOriginForDomain,
} from '@/lib/seo-schema'
import { clampSeoText } from '@/lib/seo-host-guard'
import { getArticleBySlug, getStorefrontTenant } from '@/lib/storefront-data'
import { RfqSection } from '@/components/site/faq-rfq'

export async function buildNewsArticleMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const article = await getArticleBySlug(slug, locale)
  if (!article) return { title: locale === 'zh' ? '文章详情' : 'Article' }
  const title = clampSeoText(article.seoTitle || article.title, 52)
  const description = clampSeoText(article.seoDescription || article.excerpt || article.title, 155)
  const alternates = buildAlternates(`/news/${article.slug}`, locale)
  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      type: 'article',
      url: alternates.canonical,
      ...(article.featuredImage ? { images: [{ url: article.featuredImage }] } : {}),
    },
  }
}

export async function NewsArticlePageView({ slug, locale }: { slug: string; locale: Locale }) {
  const ui = getUiText(locale)
  const [tenant, article] = await Promise.all([
    getStorefrontTenant(locale),
    getArticleBySlug(slug, locale),
  ])
  if (!article) notFound()

  const origin = siteOriginForDomain(tenant.domain)
  const articleUrl = `${origin}${localizeHref(`/news/${article.slug}`, locale)}`
  const schemas = [
    buildBreadcrumbSchema([
      { name: ui.home, url: `${origin}${localizeHref('/', locale)}` },
      { name: ui.news, url: `${origin}${localizeHref('/news', locale)}` },
      { name: article.title, url: articleUrl },
    ]),
    buildArticleSchema({
      headline: article.title,
      description: article.excerpt || article.title,
      url: articleUrl,
      image: article.featuredImage || undefined,
      datePublished: article.publishedAt || undefined,
      authorName: tenant.legalName,
      publisherName: tenant.brandLockup,
      publisherLogo: tenant.logoUrl,
    }),
  ]

  const isHtml = /<[a-z][\s\S]*>/i.test(article.content)

  return (
    <>
      {schemas.map((s, idx) => (
        <script key={idx} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(s) }} />
      ))}
      <article className="border-b border-border bg-background">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <Link href={localizeHref('/news', locale)} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden /> {ui.allArticles}
          </Link>
          <h1 className="mt-6 text-balance text-3xl font-semibold leading-tight md:text-4xl">{article.title}</h1>
          {article.publishedAt && (
            <time dateTime={article.publishedAt} className="mt-3 block font-mono text-xs text-muted-foreground">
              {new Date(article.publishedAt).toISOString().slice(0, 10)}
            </time>
          )}
          {article.featuredImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.featuredImage}
              alt={article.title}
              className="mt-8 aspect-[16/10] w-full object-cover"
            />
          )}
          {isHtml ? (
            <div
              className="mt-8 space-y-4 text-base leading-relaxed text-foreground [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          ) : (
            <div className="mt-8 space-y-4 text-base leading-relaxed text-foreground">
              {article.content.split(/\n\s*\n/).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          )}
        </div>
      </article>
      <RfqSection tenant={tenant} locale={locale} />
    </>
  )
}
