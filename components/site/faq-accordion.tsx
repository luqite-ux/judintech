'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { getLocalizedReference, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function FaqAccordion({ locale = 'en' }: { locale?: Locale }) {
  const { faqs } = getLocalizedReference(locale)
  const [open, setOpen] = useState<number | null>(0)
  return (
    <ul className="divide-y divide-border border-y border-border">
      {faqs.map((f, i) => {
        const isOpen = open === i
        return (
          <li key={f.q}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                id={`faq-trigger-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-base font-semibold hover:text-primary"
              >
                {f.q}
                <Plus className={cn('size-5 shrink-0 transition-transform motion-reduce:transition-none', isOpen && 'rotate-45')} aria-hidden />
              </button>
            </h3>
            <div
              id={`faq-panel-${i}`}
              role="region"
              aria-labelledby={`faq-trigger-${i}`}
              className={cn('grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
            >
              <div className="overflow-hidden">
                <p className="pb-5 pr-10 text-base leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
