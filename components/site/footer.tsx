import Link from 'next/link'
import type { NavItem, StorefrontCategory, StorefrontTenant } from '@/lib/engineering-reference'
import { getUiText, localizeHref, type Locale } from '@/lib/i18n'

export function SiteFooter({
  tenant,
  categories,
  navLinks,
  locale = 'en',
}: {
  tenant: StorefrontTenant
  categories: StorefrontCategory[]
  navLinks: NavItem[]
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const year = new Date().getFullYear()
  const homeHref = localizeHref('/', locale)
  const productsHref = localizeHref('/products', locale)
  const companyNav = navLinks
    .map((l) => ({ ...l, href: localizeHref(l.href, locale) }))
    .filter((l) => l.href !== productsHref && l.href !== homeHref)

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link
            href={homeHref}
            aria-label={`${tenant.brandLockup} ${ui.home}`}
            className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tenant.logoUrl}
              alt={tenant.brandLockup}
              className="h-24 w-24 object-contain"
              width={96}
              height={96}
              loading="lazy"
            />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {ui.footerBlurb}
          </p>
        </div>
        <nav aria-label={ui.footerProductsHeading}>
          <h2 className="text-sm font-semibold">{ui.footerProductsHeading}</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={localizeHref(`/products?category=${c.slug}`, locale)} className="hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={ui.footerCompanyHeading}>
          <h2 className="text-sm font-semibold">{ui.footerCompanyHeading}</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            {companyNav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-sm font-semibold">{ui.footerContactHeading}</h2>
          <address className="mt-4 flex flex-col gap-3 text-sm not-italic leading-relaxed text-muted-foreground">
            <span>{tenant.contactAddress}</span>{' '}
            <a href={tenant.contactEmailHref} className="font-mono text-foreground hover:text-primary">
              {tenant.contactEmail}
            </a>
            <a href={tenant.contactPhoneHref} className="font-mono text-foreground hover:text-primary">
              {tenant.contactPhone}
            </a>
          </address>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-muted-foreground sm:px-6 lg:px-8">
          &copy; {year} {tenant.legalName} {ui.copyrightAllRights}
        </p>
      </div>
    </footer>
  )
}
