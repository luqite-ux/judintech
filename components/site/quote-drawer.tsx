'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { useQuote } from './quote-context'

export function QuoteDrawer({ locale = 'en' }: { locale?: Locale }) {
  const ui = getUiText(locale)
  const { items, removeItem, clear, quoteOpen, setQuoteOpen } = useQuote()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!quoteOpen) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setQuoteOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [quoteOpen, setQuoteOpen])

  if (!quoteOpen) return null

  return (
    <div className="fixed inset-0 z-[70]">
      <button type="button" aria-label={ui.closeLabel} className="absolute inset-0 bg-ink/40" onClick={() => setQuoteOpen(false)} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={ui.quoteDrawerTitle}
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-background"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold">{ui.quoteDrawerTitle}</h2>
          <button ref={closeRef} type="button" onClick={() => setQuoteOpen(false)} aria-label={ui.closeLabel} className="p-2">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {ui.quoteDrawerEmpty}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((i) => (
                <li key={i.slug} className="flex items-center justify-between gap-4 py-3">
                  <Link href={localizeHref(`/products/${i.slug}`, locale)} onClick={() => setQuoteOpen(false)} className="text-sm font-medium hover:text-primary">
                    {i.name}
                  </Link>
                  <button type="button" onClick={() => removeItem(i.slug)} className="text-sm text-muted-foreground hover:text-destructive">
                    {ui.quoteRemove}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-3 border-t border-border px-6 py-4">
          <Link
            href={localizeHref('/contact#rfq-inquiry', locale)}
            onClick={() => setQuoteOpen(false)}
            className="bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground hover:bg-ink"
          >
            {ui.quoteSend}{items.length > 0 ? ` (${items.length})` : ''}
          </Link>
          {items.length > 0 && (
            <button type="button" onClick={clear} className="text-sm text-muted-foreground hover:text-foreground">
              {ui.quoteClear}
            </button>
          )}
        </div>
      </aside>
    </div>
  )
}
