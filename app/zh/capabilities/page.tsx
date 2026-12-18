import type { Metadata } from 'next'
import { buildCapabilitiesMetadata, CapabilitiesPageView } from '@/components/pages/capabilities-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildCapabilitiesMetadata('zh')
}

export default async function Page() {
  return <CapabilitiesPageView locale="zh" />
}
