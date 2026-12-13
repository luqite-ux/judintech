import Link from 'next/link'
import type { NavItem, StorefrontCategory, StorefrontTenant } from '@/lib/engineering-reference'

export function SiteFooter({
  tenant,
  categories,
  navLinks,
}: {
  tenant: StorefrontTenant
  categories: StorefrontCategory[]
  navLinks: NavItem[]
}) {
  const year = new Date().getFullYear()
  const companyNav = navLinks.filter((l) => l.href !== '/products' && l.href !== '/')

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link
            href="/"
            aria-label={`${tenant.brandLockup} Home`}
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
            Precision CNC mechanical components for woodworking and textile machinery, made from your drawings or samples in Xinchang, Zhejiang.
          </p>
        </div>
        <nav aria-label="Products">
          <h2 className="text-sm font-semibold">Products</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} className="hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="text-sm font-semibold">Company</h2>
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
          <h2 className="text-sm font-semibold">Engineering Inquiries</h2>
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
          &copy; {year} {tenant.legalName} All rights reserved.
        </p>
      </div>
    </footer>
  )
}
