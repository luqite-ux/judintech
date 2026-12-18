import type { Metadata } from 'next'
import { buildAboutMetadata, AboutPageView } from '@/components/pages/about-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildAboutMetadata('zh')
}

export default async function Page() {
  return <AboutPageView locale="zh" />
}
