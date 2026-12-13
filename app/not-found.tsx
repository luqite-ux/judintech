import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-28 text-center">
        <p className="font-mono text-sm text-primary">404</p>
        <h1 className="mt-3 text-3xl font-semibold">Page not found</h1>
        <p className="mt-3 text-base text-muted-foreground">The page you requested does not exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-ink">Back home</Link>
          <Link href="/products" className="border border-border px-5 py-3 text-sm font-semibold hover:border-primary hover:text-primary">Browse products</Link>
        </div>
      </div>
    </section>
  )
}
