import type { Metadata } from 'next'
import { buildProductsMetadata, ProductsPageView } from '@/components/pages/products-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildProductsMetadata('zh')
}

export default async function Page() {
  return <ProductsPageView locale="zh" />
}
