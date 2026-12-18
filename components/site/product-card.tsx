'use client'

import Link from 'next/link'
import { Check, Plus } from 'lucide-react'
import type { StorefrontProduct } from '@/lib/engineering-reference'
import { getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { useQuote } from './quote-context'
import { cn } from '@/lib/utils'

export function AddToQuoteButton({
  product,
  className,
  locale = 'en',
}: {
  product: Pick<StorefrontProduct, 'slug' | 'name'>
  className?: string
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const { items, addItem } = useQuote()
  const added = items.some((i) => i.slug === product.slug)
  return (
    <button
      type="button"
      onClick={() => addItem({ slug: product.slug, name: product.name })}
      className={cn(
        'inline-flex items-center gap-2 border border-border px-4 py-2.5 text-sm font-semibold hover:border-primary hover:text-primary',
        added && 'border-primary text-primary',
        className,
      )}
    >
      {added ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
      {added ? ui.inQuoteList : ui.addToQuote}
    </button>
  )
}

export function ProductCard({
  product,
  categoryName,
  priority = false,
  locale = 'en',
}: {
  product: StorefrontProduct
  categoryName?: string
  priority?: boolean
  locale?: Locale
}) {
  const href = localizeHref(`/products/${product.slug}`, locale)
  return (
    <article className="group flex h-full flex-col bg-background">
      <Link href={href} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className="aspect-square w-full object-contain transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
          width={1200}
          height={1200}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
        />
      </Link>
      <div className="flex flex-1 flex-col border-t border-border pt-4">
        <p className="font-mono text-xs text-primary">{categoryName ?? product.category}</p>
        <h3 className="mt-2 text-lg font-semibold leading-snug">
          <Link href={href} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-base leading-relaxed text-muted-foreground">{product.summary}</p>
        <div className="mt-4">
          <AddToQuoteButton product={product} locale={locale} />
        </div>
      </div>
    </article>
  )
}
