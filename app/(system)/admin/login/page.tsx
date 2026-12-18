import Link from 'next/link'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-background px-4 py-16 text-foreground">
      <form
        action="/api/auth/login"
        method="post"
        className="w-full max-w-md border border-border bg-background p-8"
      >
        <Link
          href="/"
          className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary"
        >
          JUDINTECH
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
          Customer Administration
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Sign in to manage products, articles, customer inquiries, and site settings.
        </p>
        {error ? (
          <p
            role="alert"
            className="mt-5 border border-destructive/30 bg-background px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        <label className="mt-6 block text-sm font-medium text-foreground" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className="mt-1.5 h-11 w-full border border-input bg-background px-3 text-base text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 md:text-sm"
        />
        <label className="mt-4 block text-sm font-medium text-foreground" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 h-11 w-full border border-input bg-background px-3 text-base text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 md:text-sm"
        />
        <button
          type="submit"
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-ink"
        >
          Sign in
        </button>
      </form>
    </div>
  )
}
