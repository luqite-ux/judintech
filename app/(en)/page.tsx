import type { Metadata } from 'next'
import { buildHomeMetadata, HomePageView } from '@/components/pages/home-page-view'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildHomeMetadata('en')
}

export default async function Page() {
  return <HomePageView locale="en" />
}
