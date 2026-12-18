import type { Metadata } from 'next'
import { ThankYouPageView } from '@/components/pages/thank-you-page-view'

export const metadata: Metadata = {
  title: '询盘已收到',
  description: '新昌县久鼎机械有限公司工程询盘确认页面。',
  robots: { index: false, follow: false },
}

export default async function Page() {
  return <ThankYouPageView locale="zh" />
}
