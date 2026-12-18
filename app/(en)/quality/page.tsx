import type { Metadata } from 'next'
import { buildQualityMetadata, QualityPageView } from '@/components/pages/quality-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildQualityMetadata('en')
}

export default async function Page() {
  return <QualityPageView locale="en" />
}
