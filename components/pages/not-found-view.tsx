import Link from 'next/link'
import { getUiText, localizeHref, type Locale } from '@/lib/i18n'

export function NotFoundView({ locale = 'en' }: { locale?: Locale }) {
  const ui = getUiText(locale)
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-28 text-center">
        <p className="font-mono text-sm text-primary">404</p>
        <h1 className="mt-3 text-3xl font-semibold">{ui.notFoundTitle}</h1>
        <p className="mt-3 text-base text-muted-foreground">{ui.notFoundDesc}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href={localizeHref('/', locale)} className="bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-ink">
            {ui.backHome}
          </Link>
          <Link href={localizeHref('/products', locale)} className="border border-border px-5 py-3 text-sm font-semibold hover:border-primary hover:text-primary">
            {ui.browseProductsBtn}
          </Link>
        </div>
      </div>
    </section>
  )
}
