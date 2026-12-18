import type { StorefrontTenant } from '@/lib/engineering-reference'
import { getUiText, type Locale } from '@/lib/i18n'
import { Reveal } from './reveal'
import { SectionHeading } from './section-heading'
import { FaqAccordion } from './faq-accordion'
import { RfqForm } from './rfq-form'
import { ContactFacts } from './home-sections'

export function FaqSection({ locale = 'en' }: { locale?: Locale }) {
  const ui = getUiText(locale)
  return (
    <section id="procurement-faq-accordion" className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:px-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <SectionHeading
              eyebrow={ui.faqEyebrow}
              title={ui.faqTitle}
              description={ui.faqDesc}
            />
          </Reveal>
        </div>
        <Reveal>
          <FaqAccordion locale={locale} />
        </Reveal>
      </div>
    </section>
  )
}

export function RfqSection({
  id = 'rfq-contact-section',
  tenant,
  locale = 'en',
}: {
  id?: string
  tenant?: StorefrontTenant
  locale?: Locale
}) {
  const ui = getUiText(locale)
  return (
    <section id={id} className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:px-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <SectionHeading
              eyebrow={ui.rfqEyebrow}
              title={ui.rfqTitle}
              description={ui.rfqDesc}
            />
            <div className="mt-8">
              <ContactFacts tenant={tenant} locale={locale} />
            </div>
          </Reveal>
        </div>
        <Reveal>
          <div id="rfq-inquiry" className="scroll-mt-24">
            <RfqForm phone={tenant?.contactPhone} locale={locale} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
