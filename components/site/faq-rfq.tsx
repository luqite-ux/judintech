import type { StorefrontTenant } from '@/lib/engineering-reference'
import { Reveal } from './reveal'
import { SectionHeading } from './section-heading'
import { FaqAccordion } from './faq-accordion'
import { RfqForm } from './rfq-form'
import { ContactFacts } from './home-sections'

export function FaqSection() {
  return (
    <section id="procurement-faq-accordion" className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:px-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <SectionHeading
              eyebrow="Procurement FAQ"
              title="Answers before you send a drawing"
              description="Lead time, materials, export packing and how inquiries are handled."
            />
          </Reveal>
        </div>
        <Reveal>
          <FaqAccordion />
        </Reveal>
      </div>
    </section>
  )
}

export function RfqSection({
  id = 'rfq-contact-section',
  tenant,
}: {
  id?: string
  tenant?: StorefrontTenant
}) {
  return (
    <section id={id} className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:px-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <SectionHeading
              eyebrow="Engineering Inquiries"
              title="Send a drawing or sample for quotation"
              description="Describe the part, material and quantity. Our engineers review every inquiry individually."
            />
            <div className="mt-8">
              <ContactFacts tenant={tenant} />
            </div>
          </Reveal>
        </div>
        <Reveal>
          <div id="rfq-inquiry" className="scroll-mt-24">
            <RfqForm phone={tenant?.contactPhone} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
