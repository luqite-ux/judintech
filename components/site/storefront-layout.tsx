import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import type { NavItem } from '@/lib/engineering-reference'
import { getLocalizedReference, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { siteOriginForDomain } from '@/lib/seo-schema'
import { getSiteContent, isSitePreviewEnabled } from '@/lib/site-content/site-content'
import { getCategories, getProducts, getStorefrontTenant } from '@/lib/storefront-data'
import { QuoteProvider } from '@/components/site/quote-context'
import { SiteHeader } from '@/components/site/header'
import { SiteFooter } from '@/components/site/footer'
import { QuoteDrawer } from '@/components/site/quote-drawer'
import { SearchDialog } from '@/components/site/search-dialog'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' })

export async function buildStorefrontRootMetadata(locale: Locale): Promise<Metadata> {
  const tenant = await getStorefrontTenant(locale)
  const origin = siteOriginForDomain(tenant.domain)
  const preview = await isSitePreviewEnabled()
  const host = (tenant.domain || '').trim().toLowerCase()
  const isFormalHost = Boolean(
    host &&
      host.includes('.') &&
      !host.endsWith('.vercel.app') &&
      host !== 'localhost' &&
      !host.endsWith('.local'),
  )

  return {
    metadataBase: new URL(origin),
    alternates: {
      canonical: './',
    },
    title: {
      default: tenant.seoTitle,
      template: locale === 'zh' ? '%s | JUDINTECH 久鼎机械' : '%s | JUDINTECH',
    },
    description: tenant.seoDescription,
    keywords: tenant.seoKeywords.split(',').map((s) => s.trim()).filter(Boolean),
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.png', type: 'image/png', sizes: '192x192' },
      ],
      apple: [{ url: '/apple-icon.png', type: 'image/png', sizes: '180x180' }],
      shortcut: '/favicon.ico',
    },
    openGraph: {
      title: tenant.seoTitle,
      description: tenant.seoDescription,
      type: 'website',
      locale: locale === 'zh' ? 'zh_CN' : 'en_US',
    },
    robots:
      preview || !isFormalHost
        ? { index: false, follow: false }
        : {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              'max-image-preview': 'large',
            },
          },
  }
}

export async function StorefrontRootLayout({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  const ui = getUiText(locale)
  const { defaultNavLinks } = getLocalizedReference(locale)
  const [tenant, categories, products, snapshot, preview] = await Promise.all([
    getStorefrontTenant(locale),
    getCategories(locale),
    getProducts(locale),
    getSiteContent(locale),
    isSitePreviewEnabled(),
  ])

  const productDtos = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    category: p.category,
    image: p.image,
    summary: p.description,
  }))

  const navModule = snapshot?.pages
    .find((p) => p.path === '/')
    ?.modules.find((m) => m.type === 'navigation')
  const navRows = Array.isArray(navModule?.values?.links)
    ? (navModule.values.links as { id?: string; label?: string; href?: string }[])
        .filter((l) => l.label && l.href)
        .map((l) => ({
          id: l.id ? String(l.id) : undefined,
          label: String(l.label),
          href: localizeHref(String(l.href), locale),
          mega: l.href === '/products',
        }))
    : null
  const navLinks: NavItem[] = navRows && navRows.length > 0 ? navRows : defaultNavLinks

  const adminUrl = (process.env.NEXT_PUBLIC_ADMIN_URL || 'https://admin.globle-trade.com')
    .trim()
    .replace(/\/$/, '')

  return (
    <html lang={locale === 'zh' ? 'zh-CN' : 'en'} className={`${jakarta.variable} ${jetbrains.variable} bg-background`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          {ui.skipToMain}
        </a>
        {preview && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/20 bg-background px-4 py-2 text-xs text-foreground md:px-8">
            <span className="font-medium">{ui.previewBanner}</span>
            <form action="/api/site-content/exit-preview" method="post">
              <button
                type="submit"
                className="min-h-8 border border-border bg-background px-3 font-semibold hover:border-primary hover:text-primary"
              >
                {ui.exitPreview}
              </button>
            </form>
          </div>
        )}
        <QuoteProvider>
          <SiteHeader
            logoUrl={tenant.logoUrl}
            brandLockup={tenant.brandLockup}
            categories={categories}
            productDtos={productDtos}
            navLinks={navLinks}
            navItemStyles={navModule?.styles}
            locale={locale}
            supportedLanguages={tenant.supportedLanguages}
          />
          <main id="main">
            <noscript>
              <style dangerouslySetInnerHTML={{ __html: '[data-reveal]{opacity:1!important;transform:none!important}' }} />
            </noscript>
            {children}
          </main>
          <SiteFooter tenant={tenant} categories={categories} navLinks={navLinks} locale={locale} />
          <QuoteDrawer locale={locale} />
          <SearchDialog products={productDtos} categories={categories} locale={locale} />
        </QuoteProvider>
        {!preview && process.env.NEXT_PUBLIC_TENANT_ID && (
          <script
            async
            src={`${adminUrl}/api/public/analytics.js?tenantId=${encodeURIComponent(process.env.NEXT_PUBLIC_TENANT_ID)}`}
          />
        )}
      </body>
    </html>
  )
}
