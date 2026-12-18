import type { Metadata } from 'next'
import { buildContactMetadata, ContactPageView } from '@/components/pages/contact-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildContactMetadata('en')
}

export default async function Page() {
  return <ContactPageView locale="en" />
}
