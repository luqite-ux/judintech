'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import type { ProductSearchDto, StorefrontCategory } from '@/lib/engineering-reference'
import { getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { useQuote } from './quote-context'

export function SearchDialog({
  products,
  categories,
  locale = 'en',
}: {
  products: ProductSearchDto[]
  categories: StorefrontCategory[]
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const { searchOpen, setSearchOpen } = useQuote()
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const catName = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.slug, c.name])),
    [categories],
  )

  useEffect(() => {
    if (!searchOpen) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSearchOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searchOpen, setSearchOpen])

  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return products
    return products.filter((p) => `${p.name} ${p.summary} ${catName[p.category] ?? ''}`.toLowerCase().includes(t))
  }, [q, products, catName])

  if (!searchOpen) return null

  return (
    <div className="fixed inset-0 z-[70]">
      <button type="button" aria-label={ui.closeLabel} className="absolute inset-0 bg-ink/40" onClick={() => setSearchOpen(false)} />
      <div role="dialog" aria-modal="true" aria-label={ui.searchProducts} className="relative mx-auto mt-20 w-[min(40rem,calc(100vw-2rem))] border border-border bg-background">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-5 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={ui.searchPlaceholder}
            aria-label={ui.searchProducts}
            className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
        <ul className="max-h-96 divide-y divide-border overflow-y-auto">
          {results.length === 0 && <li className="px-4 py-6 text-sm text-muted-foreground">{ui.searchEmpty}</li>}
          {results.map((p) => (
            <li key={p.slug}>
              <Link href={localizeHref(`/products/${p.slug}`, locale)} onClick={() => setSearchOpen(false)} className="flex items-center gap-4 px-4 py-3 hover:text-primary">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.name} className="size-14 object-contain" loading="lazy" />
                <span>
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="block text-sm text-muted-foreground">{catName[p.category] ?? p.category}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
