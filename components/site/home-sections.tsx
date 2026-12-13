import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import {
  cases,
  equipment,
  verifiedAssets,
  type StorefrontArticle,
  type StorefrontCategory,
  type StorefrontProduct,
  type StorefrontTenant,
} from '@/lib/engineering-reference'
import { Reveal } from './reveal'
import { SectionHeading } from './section-heading'
import { ProductCard } from './product-card'

const metrics = [
  { value: '2014', label: 'Founded in Xinchang' },
  { value: '1,600 m²', label: 'Production facility' },
  { value: '37', label: 'Machines on the floor' },
  { value: '300K-500K', label: 'Pieces per month' },
  { value: '~45 days', label: 'Standard turnaround' },
]

export function MetricsStrip() {
  return (
    <section id="manufacturing-metrics-strip" className="border-b border-border bg-background">
      <Reveal>
        <dl className="mx-auto grid max-w-7xl grid-cols-2 divide-border px-4 sm:px-6 md:grid-cols-5 lg:px-8">
          {metrics.map((m, idx) => (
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
}: {
  categories: StorefrontCategory[]
  products: StorefrontProduct[]
}) {
  return (
    <section id="product-categories-spectrum" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Product Spectrum"
            title="Four component families, one machining floor"
            description="From woodworking feeder assemblies to copper grounding fittings, every family runs through the same turning, milling and grinding line."
          />
        </Reveal>
        <ul className="mt-12 divide-y divide-border border-y border-border">
          {categories.map((c, i) => {
            const items = products.filter((p) => p.category === c.slug)
            return (
              <Reveal as="li" key={c.slug} delay={i * 60}>
                <Link
                  href={`/products?category=${c.slug}`}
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
}: {
  products: StorefrontProduct[]
  categories: StorefrontCategory[]
}) {
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]))
  return (
    <section id="featured-products-grid" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Verified Series" title="Seven product series, made to drawing or sample" />
          <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            Browse product catalog <ArrowRight className="size-4" aria-hidden />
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
              <ProductCard product={p} categoryName={catName[p.category]} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function CaseGrid({ headingLevel = 'h3', priority = false }: { headingLevel?: 'h2' | 'h3'; priority?: boolean }) {
  const H = headingLevel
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
              <p className="mt-3 text-sm text-muted-foreground">Material: {c.material}</p>
            </div>
          </article>
        </Reveal>
      ))}
    </ul>
  )
}

export function CasesShowcase() {
  return (
    <section id="nonstandard-cases-showcase" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Non-Standard Cases"
            title="Parts built from a drawing nobody else stocks"
            description="Three machining cases covering plates, bushings and heavy cast iron housings."
          />
          <Link href="/cases" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            View all machining cases <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        <div className="mt-12">
          <CaseGrid />
        </div>
        <Reveal delay={120}>
          <div className="mt-14 grid gap-6 border border-border bg-background p-6 sm:p-8 lg:grid-cols-3">
            <div className="border-t-2 border-primary pt-3">
              <p className="font-mono text-xs text-primary">01 · EXPORT SUPPLY</p>
              <h3 className="mt-2 text-lg font-semibold">Italian Woodworking Machinery Partners</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Long-term supply of multi-axis feeder stands, chrome support columns and machined cast brackets packed on export pallets (JD179-02 / JD179-05).
              </p>
            </div>
            <div className="border-t-2 border-primary pt-3">
              <p className="font-mono text-xs text-primary">02 · DOMESTIC OEM</p>
              <h3 className="mt-2 text-lg font-semibold">Textile Equipment Manufacturers</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Precision CNC drive shafts, sprockets, pulleys and LIZZINI-ground tubes built for continuous domestic textile equipment assembly lines.
              </p>
            </div>
            <div className="border-t-2 border-primary pt-3">
              <p className="font-mono text-xs text-primary">03 · ON-TIME BENCHMARK</p>
              <h3 className="mt-2 text-lg font-semibold">Over 98% Historical Delivery Reliability</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Supported by 300,000-500,000 pcs monthly output capacity, buffer raw-material planning, and approved-sample bulk quality matching.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export type WorkshopItem = (typeof verifiedAssets.workshop)[number]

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

export function EquipmentWorkshop() {
  const featured = [
    verifiedAssets.workshop[0], // factory-1: Plant gatehouse
    verifiedAssets.workshop[2], // factory-3: DATAN ME1160 machining center
    verifiedAssets.workshop[5], // factory-6: LIZZINI grinder bay
    verifiedAssets.workshop[9], // factory-10: Feeder assembly bench
    verifiedAssets.workshop[8], // factory-9: Export palletizing JD179-02/05
  ]
  return (
    <section id="equipment-workshop-lab" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Workshop Proof"
            title="Real machines, real floor, real pallets"
            description="Photographs from our Xinchang plant: DATAN machining centers, LIZZINI grinders, feeder assembly and export packing."
          />
          <Link href="/capabilities" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            Full equipment schedule <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        <div className="mt-12">
          <WorkshopGallery items={featured} layout="bento5" />
        </div>
      </div>
    </section>
  )
}

export function EquipmentTable() {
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
          <caption className="sr-only">Machine inventory</caption>
          <thead>
            <tr className="border-b border-foreground text-sm">
              <th scope="col" className="py-3 pr-4 font-semibold">Equipment</th>
              <th scope="col" className="py-3 pr-4 font-semibold">Qty</th>
              <th scope="col" className="py-3 font-semibold">Role</th>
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

export function NewsPreview({ articles }: { articles: StorefrontArticle[] }) {
  const shown = articles.slice(0, 3)
  return (
    <section id="news-updates-preview" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <SectionHeading
            eyebrow="News"
            title="Company updates"
            description={
              shown.length > 0
                ? 'Factory news, equipment capabilities and engineering notes.'
                : 'No articles have been published yet. Factory news and export updates will appear here.'
            }
          />
          <Link href="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            Open news page <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        {shown.length > 0 && (
          <ul className="mt-12 grid gap-8 md:grid-cols-3">
            {shown.map((a) => (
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
                    <h3 className="line-clamp-2 text-lg font-semibold leading-snug">
                      <Link href={`/news/${a.slug}`} className="hover:text-primary">
                        {a.title}
                      </Link>
                    </h3>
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
  )
}

export function ContactFacts({ tenant }: { tenant?: StorefrontTenant }) {
  const legalName = tenant?.legalName ?? 'Xinchang County Jiuding Machinery Co., Ltd.'
  const address =
    tenant?.contactAddress ?? 'No. 99 Xinhe South Road, Nanming Subdistrict, Xinchang County, Zhejiang, China'
  const email = tenant?.contactEmail ?? 'info@jiudingmachineryparts.com'
  const emailHref = tenant?.contactEmailHref ?? 'mailto:info@jiudingmachineryparts.com'
  const phone = tenant?.contactPhone ?? '+86 13858416778'
  const phoneHref = tenant?.contactPhoneHref ?? 'tel:+8613858416778'
  return (
    <dl className="divide-y divide-border border-y border-border">
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">Company</dt>
        <dd className="text-base">{legalName}</dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">Email</dt>
        <dd>
          <a href={emailHref} className="font-mono text-base hover:text-primary">{email}</a>
        </dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">Address</dt>
        <dd className="text-base">{address}</dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr]">
        <dt className="text-sm text-muted-foreground">Phone</dt>
        <dd>
          <a href={phoneHref} className="font-mono text-base hover:text-primary">{phone}</a>
        </dd>
      </div>
    </dl>
  )
}
