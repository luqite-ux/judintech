import type { Metadata, Viewport } from 'next'
import { buildStorefrontRootMetadata, StorefrontRootLayout } from '@/components/site/storefront-layout'
import '../globals.css'

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  return buildStorefrontRootMetadata('en')
}

export default async function EnRootLayout({ children }: { children: React.ReactNode }) {
  return <StorefrontRootLayout locale="en">{children}</StorefrontRootLayout>
}
