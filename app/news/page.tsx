import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { buildBreadcrumbSchema, serializeJsonLd, siteOriginForDomain } from '@/lib/seo-schema'
import { siteContentMetadata } from '@/lib/site-content/site-content'
import { getArticles, getStorefrontTenant } from '@/lib/storefront-data'
import { PageHero } from '@/components/site/section-heading'
import { RfqSection } from '@/components/site/faq-rfq'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const scMeta = await siteContentMetadata('/news', 'en')
  const title = scMeta.title ?? 'Company News'
  const description =
    scMeta.description ??
    'Manufacturing notes, capability updates and engineering articles from Xinchang County Jiuding Machinery Co., Ltd.'
  return {
    title,
    description,
    alternates: { canonical: '/news' },
    openGraph: { title, description, type: 'website', url: '/news' },
    ...(scMeta.robots ? { robots: scMeta.robots } : {}),
  }
}

export default async function NewsPage() {
  const [tenant, articles] = await Promise.all([
    getStorefrontTenant('en'),
    getArticles('en'),
  ])
  const origin = siteOriginForDomain(tenant.domain)
  const crumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${origin}/` },
    { name: 'News', url: `${origin}/news` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbSchema) }} />
      <PageHero eyebrow="News" title="Company updates" description="Factory news and export updates will be published here." />
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          {articles.length === 0 ? (
            <div className="border border-dashed border-border p-10 text-center">
              <h2 className="text-xl font-semibold">No articles yet</h2>
              <p className="mx-auto mt-2 max-w-md text-base text-muted-foreground">
                Nothing has been published so far. In the meantime, send us a drawing for quotation.
              </p>
              <Link href="/contact" className="mt-6 inline-flex bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-ink">
                Contact engineering
              </Link>
            </div>
          ) : (
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <li key={a.id} className="h-full">
                  <article className="flex h-full flex-col border border-border bg-background p-6">
                    {a.featuredImage && (
                      <Link href={`/news/${a.slug}`} className="mb-4 block overflow-hidden">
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
                        <Link href={`/news/${a.slug}`} className="hover:text-primary">
                          {a.title}
                        </Link>
                      </h2>
                      {a.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {a.excerpt}
                        </p>
                      )}
                      <Link
                        href={`/news/${a.slug}`}
                        className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-primary hover:underline"
                      >
                        Read article <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <RfqSection tenant={tenant} />
    </>
  )
}
