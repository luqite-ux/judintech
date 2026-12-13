import { draftMode } from 'next/headers'
import { NextResponse } from 'next/server'
import { adapterConfig, PREVIEW_COOKIE } from '@/lib/site-content/site-content'
import { allowsPreviewFormOrigin } from '@/lib/site-content/form-origin'

export async function POST(request: Request) {
  const config = adapterConfig()
  const siteOrigin = new URL(request.url).origin
  if (
    !allowsPreviewFormOrigin(request.headers, `https://${config.domain}`) &&
    !allowsPreviewFormOrigin(request.headers, siteOrigin)
  ) {
    return new Response('Forbidden', { status: 403 })
  }
  ;(await draftMode()).disable()
  const response = NextResponse.redirect(`${siteOrigin}/`, 303)
  response.cookies.set(PREVIEW_COOKIE, '', {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  response.headers.set('Cache-Control', 'no-store')
  return response
}
