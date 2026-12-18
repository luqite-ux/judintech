'use client'

import { useEffect, useRef, useState } from 'react'
import { Maximize2, X } from 'lucide-react'
import { verifiedAssets, type StorefrontTenant } from '@/lib/engineering-reference'
import { getUiText, type Locale } from '@/lib/i18n'

export function LicenseShowcase({
  id = 'standalone-license-qualification',
  tenant,
  priority = false,
  locale = 'en',
}: {
  id?: string
  tenant?: StorefrontTenant
  priority?: boolean
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      triggerRef.current?.focus()
    }
  }, [open])

  const creditCode = tenant?.creditCode ?? '91330624313570856T'
  const founded = tenant?.founded ?? '2014-09-01'
  const legalRep = tenant?.legalRep ?? (locale === 'zh' ? '梁柏钢' : 'Liang Baogang')
  const capital = tenant?.capital ?? (locale === 'zh' ? '人民币 50 万元' : 'RMB 500,000')
  const legalName =
    tenant?.legalName ??
    (locale === 'zh' ? '新昌县久鼎机械有限公司' : 'Xinchang County Jiuding Machinery Co., Ltd.')

  const facts = [
    [ui.licenseCreditCode, creditCode],
    [ui.licenseFounded, founded],
    [ui.licenseLegalRep, legalRep],
    [ui.licenseCapital, capital],
  ]

  return (
    <div id={id} className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          className="group block w-full text-left focus-visible:outline-2"
          aria-label={ui.licenseInspectBtn}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={verifiedAssets.license}
            alt={ui.licenseAlt}
            className="aspect-[4/3] w-full border border-border bg-background object-contain"
            width={1600}
            height={1200}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
          />
          <span className="mt-3 inline-flex items-center gap-2 border border-border bg-background px-4 py-2 text-sm font-medium text-foreground group-hover:border-primary group-hover:text-primary">
            <Maximize2 className="size-4" aria-hidden />
            {ui.licenseInspectBtn}
          </span>
        </button>
      </div>
      <dl className="divide-y divide-border border-y border-border">
        {facts.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
            <dt className="text-sm text-muted-foreground">{k}</dt>
            <dd className="font-mono text-base">{v}</dd>
          </div>
        ))}
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
          <dt className="text-sm text-muted-foreground">{ui.licenseRegName}</dt>
          <dd className="text-base">{legalName}</dd>
        </div>
      </dl>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={ui.licenseAlt} className="fixed inset-0 z-[80] flex items-center justify-center bg-background p-4">
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label={ui.licenseCloseViewer}
            className="absolute right-4 top-4 inline-flex size-11 items-center justify-center border border-border bg-background hover:text-primary"
          >
            <X className="size-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={verifiedAssets.license} alt={ui.licenseAlt} className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </div>
  )
}
