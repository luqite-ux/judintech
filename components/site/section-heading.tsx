import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  headingStyle,
  descriptionStyle,
  as: Tag = 'h2',
}: {
  eyebrow: string
  title: string
  description?: string
  className?: string
  headingStyle?: CSSProperties
  descriptionStyle?: CSSProperties
  as?: 'h1' | 'h2'
}) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <p className="flex items-center gap-3 font-mono text-sm text-primary">
        <span aria-hidden className="h-0.5 w-8 bg-accent" />
        {eyebrow}
      </p>
      <Tag
        style={headingStyle}
        className={cn(
          'mt-4 text-balance font-semibold leading-tight tracking-tight',
          Tag === 'h1' ? 'text-3xl md:text-4xl' : 'text-2xl md:text-4xl',
          headingStyle && 'hq-typography',
        )}
      >
        {title}
      </Tag>
      {description && (
        <p
          style={descriptionStyle}
          className={cn(
            'mt-4 text-pretty text-base leading-relaxed text-muted-foreground lg:text-lg',
            descriptionStyle && 'hq-typography',
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}

export function PageHero({
  eyebrow,
  title,
  description,
  headingStyle,
  descriptionStyle,
}: {
  eyebrow: string
  title: string
  description: string
  headingStyle?: CSSProperties
  descriptionStyle?: CSSProperties
}) {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <SectionHeading
          as="h1"
          eyebrow={eyebrow}
          title={title}
          description={description}
          headingStyle={headingStyle}
          descriptionStyle={descriptionStyle}
          className="max-w-3xl"
        />
      </div>
    </section>
  )
}
