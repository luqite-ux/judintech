import type { Metadata } from 'next'
import { ThankYouPageView } from '@/components/pages/thank-you-page-view'

export const metadata: Metadata = {
  title: 'Inquiry Received',
  description: 'Engineering quote request confirmation from Xinchang County Jiuding Machinery Co., Ltd.',
  robots: { index: false, follow: false },
}

export default async function Page() {
  return <ThankYouPageView locale="en" />
}
