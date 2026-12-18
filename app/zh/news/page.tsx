import type { Metadata } from 'next'
import { buildNewsMetadata, NewsPageView } from '@/components/pages/news-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildNewsMetadata('zh')
}

export default async function Page() {
  return <NewsPageView locale="zh" />
}
