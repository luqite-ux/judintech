'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { getLocalizedReference, getUiText, localizeHref, type Locale } from '@/lib/i18n'
import { resolveSiteTypographyStyle } from './site-typography'
import { cn } from '@/lib/utils'

export type HeroSlideOverride = {
  eyebrow?: string
  title?: string
  copy?: string
  cta?: string
  href?: string
  image?: string
  mobileImage?: string
  alt?: string
}

export function HeroCarousel({
  primaryOverride,
  heroStyles,
  locale = 'en',
}: {
  primaryOverride?: HeroSlideOverride
  heroStyles?: unknown
  locale?: Locale
}) {
  const ui = getUiText(locale)
  const { heroSlides } = getLocalizedReference(locale)
  const slides = heroSlides.map((s, idx) =>
    idx === 0 && primaryOverride
      ? {
          ...s,
          eyebrow: primaryOverride.eyebrow || ui.heroEyebrow,
          ...(primaryOverride.title ? { title: primaryOverride.title } : {}),
          ...(primaryOverride.copy ? { copy: primaryOverride.copy } : {}),
          ...(primaryOverride.cta ? { cta: primaryOverride.cta } : {}),
          ...(primaryOverride.href ? { href: localizeHref(primaryOverride.href, locale) } : {}),
          ...(primaryOverride.image ? { image: primaryOverride.image } : {}),
          ...(primaryOverride.mobileImage ? { mobileImage: primaryOverride.mobileImage } : {}),
          ...(primaryOverride.alt ? { alt: primaryOverride.alt } : {}),
        }
      : { ...s, href: localizeHref(s.href, locale), eyebrow: ui.heroEyebrow },
  )

  const headlineStyle = resolveSiteTypographyStyle(heroStyles, 'headline')
  const copyStyle = resolveSiteTypographyStyle(heroStyles, 'supporting_copy')

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(true)

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const go = useCallback((n: number) => setIndex((n + slides.length) % slides.length), [slides.length])

  useEffect(() => {
    if (paused || reduced) return
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000)
    return () => clearInterval(id)
  }, [paused, reduced, slides.length])

  return (
    <section
      id="hero-banner-carousel"
      aria-roledescription="carousel"
      aria-label={ui.heroCarouselLabel}
      className="relative border-b border-border bg-background"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="grid">
        {slides.map((s, i) => {
          const active = i === index
          return (
            <div
              key={s.image + i}
              role="group"
              aria-roledescription="slide"
              aria-label={ui.slideOf(i + 1, slides.length)}
              aria-hidden={!active}
              className={cn(
                'col-start-1 row-start-1 transition-opacity duration-700 motion-reduce:transition-none',
                active ? 'visible opacity-100' : 'invisible opacity-0',
              )}
            >
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt={s.alt}
                  className="aspect-[12/5] w-full object-cover"
                  width={2880}
                  height={1200}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 hidden w-[54%] bg-gradient-to-r from-ink/75 to-transparent md:block"
                />
                <div className="absolute inset-y-0 left-0 hidden w-[48%] items-center pl-[7%] md:flex">
                  <SlideText slide={s} index={i} active={active} tone="overlay" defaultEyebrow={ui.heroEyebrow} headlineStyle={i === 0 ? headlineStyle : undefined} copyStyle={i === 0 ? copyStyle : undefined} />
                </div>
              </div>
              <div className="bg-ink px-5 py-8 md:hidden">
                <SlideText slide={s} index={i} active={active} tone="panel" defaultEyebrow={ui.heroEyebrow} headlineStyle={i === 0 ? headlineStyle : undefined} copyStyle={i === 0 ? copyStyle : undefined} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border bg-background px-5 py-3 md:absolute md:bottom-6 md:right-8 md:z-10 md:justify-start md:border-t-0 md:bg-transparent md:p-0">
        <div className="flex items-center gap-1.5 border border-border bg-background px-2 py-1">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label={ui.prevSlide}
            className="inline-flex size-9 items-center justify-center hover:text-primary focus-visible:outline-2"
          >
            <ChevronLeft className="size-4" />
          </button>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={ui.goToSlide(i + 1)}
              aria-current={i === index}
              className="flex min-h-11 min-w-8 items-center justify-center px-1 focus-visible:outline-2"
            >
              <span className={cn('block h-1 transition-[width,background-color] duration-200', i === index ? 'w-6 bg-primary' : 'w-3 bg-border')} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label={ui.nextSlide}
            className="inline-flex size-9 items-center justify-center hover:text-primary focus-visible:outline-2"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? ui.playSlides : ui.pauseSlides}
          className="inline-flex size-11 items-center justify-center border border-border bg-background hover:text-primary focus-visible:outline-2"
        >
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      </div>
    </section>
  )
}

function SlideText({
  slide,
  index,
  active,
  tone,
  defaultEyebrow,
  headlineStyle,
  copyStyle,
}: {
  slide: { eyebrow?: string; title: string; copy: string; cta: string; href: string }
  index: number
  active: boolean
  tone: 'overlay' | 'panel'
  defaultEyebrow: string
  headlineStyle?: CSSProperties
  copyStyle?: CSSProperties
}) {
  const Heading = index === 0 ? 'h1' : 'h2'
  return (
    <div className="max-w-xl text-ink-foreground">
      <p className="font-mono text-xs tracking-wide text-accent">{slide.eyebrow || defaultEyebrow}</p>
      <Heading
        style={headlineStyle}
        className={cn(
          'mt-3 text-balance font-semibold leading-tight',
          tone === 'overlay' ? 'text-[30px] lg:text-5xl' : 'text-[30px]',
          headlineStyle && 'hq-typography',
        )}
      >
        {slide.title}
      </Heading>
      <p
        style={copyStyle}
        className={cn(
          'mt-4 text-pretty text-base font-normal leading-relaxed text-ink-foreground/90',
          copyStyle && 'hq-typography',
        )}
      >
        {slide.copy}
      </p>
      <Link
        href={slide.href}
        tabIndex={active ? 0 : -1}
        className="mt-6 inline-flex bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-accent hover:text-accent-foreground"
      >
        {slide.cta}
      </Link>
    </div>
  )
}
