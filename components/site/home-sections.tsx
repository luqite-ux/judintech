import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type {
  StorefrontArticle,
  StorefrontCategory,
  StorefrontProduct,
  StorefrontTenant,
} from '@/lib/engineering-reference'
import {
  getLocalizedReference,
  getUiText,
  localizeHref,
  type Locale,
  type LocalizedWorkshopItem,
} from '@/lib/i18n'
import { Reveal } from './reveal'
import { SectionHeading } from './section-heading'
import { ProductCard } from './product-card'

export function MetricsStrip({ locale = 'en' }: { locale?: Locale }) {
  const ui = getUiText(locale)
  return (
    <section id="manufacturing-metrics-strip" className="border-b border-border bg-background">
      <Reveal>
        <dl className="mx-auto grid max-w-7xl grid-cols-2 divide-border px-4 sm:px-6 md:grid-cols-5 lg:px-8">
          {ui.metrics.map((m, idx) => (
            <div
              key={m.label}
              className={
                idx === 4
                  ? 'col-span-2 border-t border-border py-8 md:col-span-1 md:border-l md:border-t-0 md:py-10 md:pl-5'
                  : idx % 2 === 1
                    ? 'border-l border-border py-8 pl-5 md:py-10'
                    : idx === 2
                      ? 'border-t border-border py-8 md:border-l md:border-t-0 md:py-10 md:pl-5'
                      : 'py-8 md:py-10 md:pl-2'
              }
            >
              <dd className="font-mono text-2xl font-semibold tabular-nums text-foreground md:text-3xl">{m.value}</dd>
              <dt className="mt-2 text-sm text-muted-foreground">{m.label}</dt>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}

export function CategorySpectrum({
  categories,
  products,
  locale = 'en',
}: {
  categories: StorefrontCategory[]
  products: StorefrontProduct[]
  locale?: Locale
}) {
  const ui = getUiText(locale)
  return (
    <section id="product-categories-spectrum" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={ui.spectrumEyebrow}
            title={ui.spectrumTitle}
            description={ui.spectrumDesc}
          />
        </Reveal>
        <ul className="mt-12 divide-y divide-border border-y border-border">
          {categories.map((c, i) => {
            const items = products.filter((p) => p.category === c.slug)
            return (
              <Reveal as="li" key={c.slug} delay={i * 60}>
                <Link
                  href={localizeHref(`/products?category=${c.slug}`, locale)}
                  className="group grid items-center gap-6 py-8 md:grid-cols-[1.1fr_1.4fr_auto]"
                >
                  <h3 className="text-2xl font-semibold leading-tight group-hover:text-primary">{c.name}</h3>
                  <p className="text-base leading-relaxed text-muted-foreground">{c.description}</p>
                  <div className="flex items-center gap-4">
                    <div className="flex">
                      {items.map((p) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={p.slug} src={p.image} alt={p.name} className="size-20 object-contain" loading="lazy" />
                      ))}
                    </div>
                    <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function FeaturedProducts({
  products,
  categories,
  locale = 'en',
}: {
  products: StorefrontProduct[]
  categories: StorefrontCategory[]
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]))
  return (
    <section id="featured-products-grid" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={ui.featuredEyebrow} title={ui.featuredTitle} />
          <Link href={localizeHref('/products', locale)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {ui.browseCatalog} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-12">
          {products.map((p, i) => (
            <Reveal
              as="li"
              key={p.slug}
              delay={(i % 4) * 70}
              className={i < 3 ? 'lg:col-span-4' : 'lg:col-span-3'}
            >
              <ProductCard product={p} categoryName={catName[p.category]} locale={locale} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function CaseGrid({
  headingLevel = 'h3',
  priority = false,
  locale = 'en',
}: {
  headingLevel?: 'h2' | 'h3'
  priority?: boolean
  locale?: Locale
}) {
  const H = headingLevel
  const ui = getUiText(locale)
  const { cases } = getLocalizedReference(locale)
  return (
    <ul className="grid gap-x-8 gap-y-14 md:grid-cols-3">
      {cases.map((c, i) => (
        <Reveal as="li" key={c.slug} delay={i * 80}>
          <article className="flex h-full flex-col">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.image}
              alt={c.title}
              className="aspect-square w-full object-contain"
              width={1200}
              height={1200}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
            />
            <div className="flex flex-1 flex-col border-t border-border pt-4">
              <p className="font-mono text-xs text-primary">{c.process}</p>
              <H className="mt-2 text-lg font-semibold leading-snug">{c.title}</H>
              <p className="mt-2 flex-1 text-base leading-relaxed text-muted-foreground">{c.summary}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {ui.materialLabel}
                {c.material}
              </p>
            </div>
          </article>
        </Reveal>
      ))}
    </ul>
  )
}

export function CasesShowcase({ locale = 'en' }: { locale?: Locale }) {
  const ui = getUiText(locale)
  return (
    <section id="nonstandard-cases-showcase" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={ui.casesEyebrow}
            title={ui.casesTitle}
            description={ui.casesDesc}
          />
          <Link href={localizeHref('/cases', locale)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {ui.viewAllCases} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        <div className="mt-12">
          <CaseGrid locale={locale} />
        </div>
        <Reveal delay={120}>
          <div className="mt-14 grid gap-6 border border-border bg-background p-6 sm:p-8 lg:grid-cols-3">
            {ui.caseHighlights.map((item) => (
              <div key={item.tag} className="border-t-2 border-primary pt-3">
                <p className="font-mono text-xs text-primary">{item.tag}</p>
                <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export type WorkshopItem = LocalizedWorkshopItem

export function WorkshopGallery({
  items,
  headingLevel = 'h3',
  layout = 'bento5',
  priority = false,
}: {
  items: readonly WorkshopItem[]
  headingLevel?: 'h2' | 'h3'
  layout?: 'bento5' | 'grid4' | 'grid3' | 'grid2'
  priority?: boolean
}) {
  const H = headingLevel
  const ulClass =
    layout === 'grid4'
      ? 'grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4'
      : layout === 'grid3'
        ? 'grid gap-x-6 gap-y-10 md:grid-cols-3'
        : layout === 'grid2'
          ? 'grid gap-x-8 gap-y-10 sm:grid-cols-2'
          : 'grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-6'

  return (
    <ul className={ulClass}>
      {items.map((p, i) => (
        <Reveal
          as="li"
          key={p.src}
          delay={(i % 4) * 60}
          className={layout === 'bento5' ? (i < 2 ? 'lg:col-span-3' : 'lg:col-span-2') : undefined}
        >
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.src}
              alt={p.alt}
              className="aspect-[4/3] w-full object-cover"
              width={1600}
              height={1200}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
            />
            <figcaption className="mt-3">
              <H className="text-base font-semibold">{p.title}</H>
              <p className="text-sm text-muted-foreground">{p.note}</p>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </ul>
  )
}

export function EquipmentWorkshop({ locale = 'en' }: { locale?: Locale }) {
  const ui = getUiText(locale)
  const { workshop } = getLocalizedReference(locale)
  const featured = [
    workshop[0],
    workshop[2],
    workshop[5],
    workshop[9],
    workshop[8],
  ]
  return (
    <section id="equipment-workshop-lab" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={ui.workshopEyebrow}
            title={ui.workshopTitle}
            description={ui.workshopDesc}
          />
          <Link href={localizeHref('/capabilities', locale)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {ui.fullEquipmentSchedule} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        <div className="mt-12">
          <WorkshopGallery items={featured} layout="bento5" />
        </div>
      </div>
    </section>
  )
}

export function EquipmentTable({ locale = 'en' }: { locale?: Locale }) {
  const ui = getUiText(locale)
  const { equipment } = getLocalizedReference(locale)
  return (
    <>
      <ul className="divide-y divide-border border-y border-border md:hidden">
        {equipment.map((e) => (
          <li key={e.name} className="py-4">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-base font-medium text-foreground">{e.name}</p>
              <span className="shrink-0 font-mono text-sm tabular-nums text-primary">{e.count}</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{e.role}</p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[36rem] border-collapse text-left">
          <caption className="sr-only">{ui.equipmentCaption}</caption>
          <thead>
            <tr className="border-b border-foreground text-sm">
              <th scope="col" className="py-3 pr-4 font-semibold">{ui.equipmentColName}</th>
              <th scope="col" className="py-3 pr-4 font-semibold">{ui.equipmentColQty}</th>
              <th scope="col" className="py-3 font-semibold">{ui.equipmentColRole}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {equipment.map((e) => (
              <tr key={e.name}>
                <th scope="row" className="py-4 pr-4 text-base font-medium">{e.name}</th>
                <td className="py-4 pr-4 font-mono text-sm tabular-nums">{e.count}</td>
                <td className="py-4 text-base text-muted-foreground">{e.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export function NewsPreview({
  articles,
  locale = 'en',
}: {
  articles: StorefrontArticle[]
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const shown = articles.slice(0, 3)
  return (
    <section id="news-updates-preview" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <SectionHeading
            eyebrow={ui.newsEyebrow}
            title={ui.newsTitle}
            description={shown.length > 0 ? ui.newsDescHasArticles : ui.newsDescEmpty}
          />
          <Link href={localizeHref('/news', locale)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {ui.openNewsPage} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        {shown.length > 0 && (
          <ul className="mt-12 grid gap-8 md:grid-cols-3">
            {shown.map((a) => (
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
                    <h3 className="line-clamp-2 text-lg font-semibold leading-snug">
                      <Link href={localizeHref(`/news/${a.slug}`, locale)} className="hover:text-primary">
                        {a.title}
                      </Link>
                    </h3>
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
  )
}

export function ContactFacts({
  tenant,
  locale = 'en',
}: {
  tenant?: StorefrontTenant
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const legalName =
    tenant?.legalName ??
    (locale === 'zh' ? '新昌县久鼎机械有限公司' : 'Xinchang County Jiuding Machinery Co., Ltd.')
  const address =
    tenant?.contactAddress ??
    (locale === 'zh'
      ? '浙江省绍兴市新昌县南明街道新和南路99号'
      : 'No. 99 Xinhe South Road, Nanming Subdistrict, Xinchang County, Zhejiang, China')
  const email = tenant?.contactEmail ?? 'info@jiudingmachineryparts.com'
  const emailHref = tenant?.contactEmailHref ?? 'mailto:info@jiudingmachineryparts.com'
  const phone = tenant?.contactPhone ?? '+86 13858416778'
  const phoneHref = tenant?.contactPhoneHref ?? 'tel:+8613858416778'
  return (
    <dl className="divide-y divide-border border-y border-border">
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">{ui.contactCompany}</dt>
        <dd className="text-base">{legalName}</dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">{ui.contactEmail}</dt>
        <dd>
          <a href={emailHref} className="font-mono text-base hover:text-primary">{email}</a>
        </dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">{ui.contactAddress}</dt>
        <dd className="text-base">{address}</dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">{ui.contactPhone}</dt>
        <dd>
          <a href={phoneHref} className="font-mono text-base hover:text-primary">{phone}</a>
        </dd>
      </div>
    </dl>
  )
}
