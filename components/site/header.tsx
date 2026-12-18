'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ChevronDown, ClipboardList, Globe, Menu, Search, X } from 'lucide-react'
import type { NavItem, ProductSearchDto, StorefrontCategory } from '@/lib/engineering-reference'
import { getUiText, localizeHref, switchLocalePath, type Locale } from '@/lib/i18n'
import { resolveSiteTypographyStyle } from './site-typography'
import { useQuote } from './quote-context'
import { cn } from '@/lib/utils'

export function SiteHeader({
  logoUrl,
  brandLockup,
  categories,
  productDtos,
  navLinks,
  navItemStyles,
  locale = 'en',
  supportedLanguages = ['en', 'zh'],
}: {
  logoUrl: string
  brandLockup: string
  categories: StorefrontCategory[]
  productDtos: ProductSearchDto[]
  navLinks: NavItem[]
  navItemStyles?: unknown
  locale?: Locale
  supportedLanguages?: string[]
}) {
  const pathname = usePathname() || (locale === 'zh' ? '/zh' : '/')
  const ui = getUiText(locale)
  const { items, setQuoteOpen, setSearchOpen } = useQuote()
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const mobileBtnRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const homeHref = localizeHref('/', locale)
  const productsHref = localizeHref('/products', locale)
  const contactRfqHref = localizeHref('/contact#rfq-inquiry', locale)
  const showLangSwitch = supportedLanguages.includes('en') && supportedLanguages.includes('zh')
  const targetLocale: Locale = locale === 'zh' ? 'en' : 'zh'
  const switchHref = switchLocalePath(pathname, targetLocale)

  const navStyleFor = (id?: string) =>
    (id ? resolveSiteTypographyStyle(navItemStyles, `links.${id}.label`) : undefined) ??
    resolveSiteTypographyStyle(navItemStyles, 'links.nav-products.label')

  const normalizedLinks = navLinks.map((l) => ({
    ...l,
    href: localizeHref(l.href, locale),
  }))
  const productsLink = normalizedLinks.find((l) => l.href === productsHref)
  const productsLinkStyle = navStyleFor(productsLink?.id ?? 'nav-products')
  const regularLinks = normalizedLinks.filter((l) => l.href !== productsHref)

  useEffect(() => {
    setMegaOpen(false)
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        mobileBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const links = () => Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])

  const onPanelKey = (e: React.KeyboardEvent) => {
    const list = links()
    const idx = list.indexOf(document.activeElement as HTMLAnchorElement)
    if (e.key === 'Escape') {
      setMegaOpen(false)
      triggerRef.current?.focus()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      list[(idx + 1) % list.length]?.focus()
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      list[(idx - 1 + list.length) % list.length]?.focus()
    }
  }

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 120)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link href={homeHref} className="shrink-0" aria-label={`${brandLockup} ${ui.home}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl}
            alt={brandLockup}
            className="h-12 w-12 object-contain"
            width={48}
            height={48}
            loading="eager"
            fetchPriority="high"
          />
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 items-center gap-1 lg:flex">
          <div className="relative" onMouseEnter={openMega} onMouseLeave={scheduleClose}>
            <div className="inline-flex items-center">
              <Link
                href={productsHref}
                aria-current={pathname.startsWith(productsHref) ? 'page' : undefined}
                style={productsLinkStyle}
                className={cn(
                  'inline-flex items-center gap-1 py-2 pl-3 pr-1 text-sm font-medium hover:text-primary',
                  productsLinkStyle && 'hq-typography',
                  pathname.startsWith(productsHref) && 'text-primary',
                )}
              >
                {productsLink?.label || ui.products}
              </Link>
              <button
                ref={triggerRef}
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="true"
                aria-controls="mega-products"
                aria-label={productsLink?.label || ui.products}
                onClick={() => setMegaOpen((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setMegaOpen(true)
                    requestAnimationFrame(() => links()[0]?.focus())
                  } else if (e.key === 'Escape') setMegaOpen(false)
                }}
                className={cn(
                  'inline-flex items-center justify-center py-2 pl-0.5 pr-2 text-sm hover:text-primary',
                  pathname.startsWith(productsHref) && 'text-primary',
                )}
              >
                <ChevronDown className={cn('size-4 transition-transform', megaOpen && 'rotate-180')} aria-hidden />
              </button>
            </div>
            {megaOpen && (
              <div
                id="mega-products"
                ref={panelRef}
                onKeyDown={onPanelKey}
                className="fixed left-1/2 top-16 w-[min(72rem,calc(100vw-2rem))] -translate-x-1/2 border border-border bg-background p-6 shadow-sm"
              >
                <ul className="grid grid-cols-4 gap-6">
                  {categories.map((c) => {
                    const first = productDtos.find((p) => p.category === c.slug)
                    const count = productDtos.filter((p) => p.category === c.slug).length
                    const thumb = first?.image || c.image
                    return (
                      <li key={c.slug}>
                        <Link
                          href={localizeHref(`/products?category=${c.slug}`, locale)}
                          className="group block focus-visible:outline-2"
                        >
                          {thumb && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={thumb} alt={first?.name ?? c.name} className="aspect-[4/3] w-full object-contain" loading="lazy" />
                          )}
                          <span className="mt-3 block text-sm font-semibold group-hover:text-primary group-focus-visible:text-primary">
                            {c.name}
                          </span>
                          <span className="block font-mono text-xs text-muted-foreground">
                            {ui.seriesCount(count)}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-5 border-t border-border pt-4">
                  <Link href={productsHref} className="text-sm font-medium text-primary hover:underline">
                    {ui.viewFullCatalog}
                  </Link>
                </div>
              </div>
            )}
          </div>
          {regularLinks.map((l) => {
            const st = navStyleFor(l.id)
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname.startsWith(l.href) ? 'page' : undefined}
                style={st}
                className={cn(
                  'px-3 py-2 text-sm font-medium hover:text-primary',
                  st && 'hq-typography',
                  pathname.startsWith(l.href) && 'text-primary',
                )}
              >
                {l.label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          {showLangSwitch && (
            <Link
              href={switchHref}
              hrefLang={targetLocale === 'zh' ? 'zh-CN' : 'en'}
              aria-label={locale === 'zh' ? 'Switch to English' : 'Switch language to Chinese'}
              className="inline-flex h-9 items-center gap-1.5 border border-border px-2.5 font-mono text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Globe className="size-3.5 text-muted-foreground" aria-hidden />
              <span>{locale === 'zh' ? 'EN' : 'ZH'}</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex size-10 items-center justify-center hover:text-primary"
            aria-label={ui.searchProducts}
          >
            <Search className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setQuoteOpen(true)}
            className="relative inline-flex size-10 items-center justify-center hover:text-primary"
            aria-label={ui.openQuoteList(items.length)}
          >
            <ClipboardList className="size-5" aria-hidden />
            {items.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center bg-primary font-mono text-[10px] text-primary-foreground">
                {items.length}
              </span>
            )}
          </button>
          <Link
            href={contactRfqHref}
            className="ml-2 hidden bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-ink sm:inline-flex"
          >
            {ui.requestQuote}
          </Link>
          <button
            ref={mobileBtnRef}
            type="button"
            className="inline-flex size-10 items-center justify-center lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? ui.closeMenu : ui.openMenu}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border bg-background lg:hidden">
          <ul className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
            <li>
              <Link
                href={productsHref}
                style={productsLinkStyle}
                className={cn('block border-b border-border py-3 text-base font-medium', productsLinkStyle && 'hq-typography')}
              >
                {productsLink?.label || ui.products}
              </Link>
              <ul className="border-b border-border pb-2 pl-4">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={localizeHref(`/products?category=${c.slug}`, locale)}
                      className="block py-2 text-sm text-muted-foreground"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            {regularLinks.map((l) => {
              const st = navStyleFor(l.id)
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    style={st}
                    className={cn('block border-b border-border py-3 text-base font-medium', st && 'hq-typography')}
                  >
                    {l.label}
                  </Link>
                </li>
              )
            })}
            {showLangSwitch && (
              <li className="border-b border-border py-3">
                <Link
                  href={switchHref}
                  hrefLang={targetLocale === 'zh' ? 'zh-CN' : 'en'}
                  className="inline-flex items-center gap-2 font-mono text-sm font-medium text-primary"
                >
                  <Globe className="size-4" aria-hidden />
                  {locale === 'zh' ? 'Switch to English (EN)' : 'Chinese (ZH)'}
                </Link>
              </li>
            )}
            <li className="py-3">
              <Link href={contactRfqHref} className="inline-flex bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
                {ui.requestQuote}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
