import type { Metadata } from 'next'
import { buildCasesMetadata, CasesPageView } from '@/components/pages/cases-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildCasesMetadata('en')
}

export default async function Page() {
  return <CasesPageView locale="en" />
}
