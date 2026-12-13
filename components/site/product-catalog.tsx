'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import type { StorefrontCategory, StorefrontProduct } from '@/lib/engineering-reference'
import { ProductCard } from './product-card'
import { cn } from '@/lib/utils'

export function ProductCatalog({
  products,
  categories,
}: {
  products: StorefrontProduct[]
  categories: StorefrontCategory[]
}) {
  const params = useSearchParams()
  const initial = params.get('category') ?? 'all'
  const [category, setCategory] = useState(categories.some((c) => c.slug === initial) ? initial : 'all')
  const [q, setQ] = useState('')

  const catName = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.slug, c.name])),
    [categories],
  )

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return products.filter(
      (p) =>
        (category === 'all' || p.category === category) &&
        (!t || `${p.name} ${p.summary} ${p.materials} ${p.process} ${p.model}`.toLowerCase().includes(t)),
    )
  }, [category, q, products])

  const tabs = [{ slug: 'all', name: 'All series' }, ...categories]

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="Component families">
        {categories.map((c) => {
          const active = category === c.slug
          const count = products.filter((p) => p.category === c.slug).length
          return (
            <button
              key={c.slug}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(active ? 'all' : c.slug)}
              className={cn(
                'flex flex-col justify-between border p-5 text-left transition-colors hover:border-primary',
                active ? 'border-primary bg-background' : 'border-border bg-background',
              )}
            >
              <div>
                <p className="font-mono text-xs text-primary">{count} {count === 1 ? 'series' : 'series'}</p>
                <p className="mt-2 text-base font-semibold text-foreground">{c.name}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.description}</p>
              </div>
              <span className={cn('mt-4 inline-block text-xs font-semibold', active ? 'text-primary' : 'text-muted-foreground')}>
                {active ? 'Active filter (click to reset)' : 'Filter family'}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-8 grid gap-4 border border-border bg-background p-5 sm:grid-cols-3">
        <div>
          <p className="font-mono text-xs text-primary">01 · DRAWING & SAMPLE MATCH</p>
          <p className="mt-1 text-sm text-muted-foreground">Components machined from customer blueprints, STEP files or physical reference samples.</p>
        </div>
        <div>
          <p className="font-mono text-xs text-primary">02 · VERIFIED MATERIALS</p>
          <p className="mt-1 text-sm text-muted-foreground">Carbon steel, alloy steel, cast iron, aluminum alloys, steel tubing, brass and copper.</p>
        </div>
        <div>
          <p className="font-mono text-xs text-primary">03 · TURNAROUND & OUTPUT</p>
          <p className="mt-1 text-sm text-muted-foreground">~45-day standard batch lead time supported by 300,000-500,000 pcs monthly plant capacity.</p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-6 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-x-6 gap-y-2">
          {tabs.map((t) => (
            <button
              key={t.slug}
              type="button"
              aria-pressed={category === t.slug}
              onClick={() => setCategory(t.slug)}
              className={cn(
                'border-b-2 py-2 text-sm font-medium hover:text-primary',
                category === t.slug ? 'border-primary text-primary' : 'border-transparent text-muted-foreground',
              )}
            >
              {t.name}
            </button>
          ))}
        </div>
        <label className="flex w-full items-center gap-2 border border-input px-3 md:w-72">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <span className="sr-only">Search the catalog</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the catalog"
            className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <p className="mt-6 font-mono text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} series shown
      </p>

      {filtered.length === 0 ? (
        <p className="mt-10 text-base text-muted-foreground">No series match your filters. Send us your drawing and we will quote it directly.</p>
      ) : (
        <ul className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-12">
          {filtered.map((p, idx) => {
            const n = filtered.length
            const colSpan =
              n === 1 ? 'sm:col-span-2 lg:col-span-6 lg:col-start-4' :
              n === 2 ? 'lg:col-span-6' :
              n === 3 || n === 6 ? 'lg:col-span-4' :
              n === 5 ? (idx < 3 ? 'lg:col-span-4' : 'lg:col-span-6') :
              n === 7 ? (idx < 3 ? 'lg:col-span-4' : 'lg:col-span-3') :
              'lg:col-span-3'
            return (
              <li key={p.slug} className={colSpan}>
                <ProductCard product={p} categoryName={catName[p.category]} />
              </li>
            )
          })}
        </ul>
      )}

      {filtered.length > 0 && (
        <div className="mt-20">
          <h2 className="text-2xl font-semibold">Specification comparison</h2>
          <ul className="mt-6 grid gap-4 md:hidden">
            {filtered.map((p) => (
              <li key={p.slug} className="border border-border bg-background p-4">
                <Link href={`/products/${p.slug}`} className="text-base font-semibold text-foreground hover:text-primary">
                  {p.name}
                </Link>
                <p className="mt-1 font-mono text-xs text-primary">{catName[p.category] ?? p.category}</p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div>
                    <dt className="inline font-medium text-foreground">Process: </dt>
                    <dd className="inline text-muted-foreground">{p.process}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-foreground">Materials: </dt>
                    <dd className="inline text-muted-foreground">{p.materials}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <div className="mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[48rem] border-collapse text-left">
              <caption className="sr-only">Comparison of product series by category, process and materials</caption>
              <thead>
                <tr className="border-b border-foreground text-sm">
                  <th scope="col" className="py-3 pr-4 font-semibold">Series</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Category</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Process</th>
                  <th scope="col" className="py-3 font-semibold">Materials</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p) => (
                  <tr key={p.slug} className="align-top">
                    <th scope="row" className="py-4 pr-4 text-base font-medium">
                      <Link href={`/products/${p.slug}`} className="hover:text-primary">
                        {p.name}
                      </Link>
                    </th>
                    <td className="py-4 pr-4 text-base text-muted-foreground">{catName[p.category] ?? p.category}</td>
                    <td className="py-4 pr-4 text-base text-muted-foreground">{p.process}</td>
                    <td className="py-4 text-base text-muted-foreground">{p.materials}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
