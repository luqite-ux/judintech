import type { Metadata } from 'next'
import { buildNewsArticleMetadata, NewsArticlePageView } from '@/components/pages/news-article-page-view'

export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return buildNewsArticleMetadata(slug, 'zh')
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <NewsArticlePageView slug={slug} locale="zh" />
}
