import type { Metadata } from 'next'
import { getProducts } from '@/lib/storefront-data'
import { buildProductDetailMetadata, ProductDetailPageView } from '@/components/pages/product-detail-page-view'

export const revalidate = 60

export async function generateStaticParams() {
  const prods = await getProducts('zh')
  return prods.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return buildProductDetailMetadata(slug, 'zh')
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ProductDetailPageView slug={slug} locale="zh" />
}
