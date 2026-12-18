import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE } from '@/lib/admin-session'
import { evaluateHostSeoDecision } from '@/lib/seo-host-guard'
import { isServiceGuardExcludedPath, isWebsiteServiceAvailable } from '@/lib/service-status'
import {
  PREVIEW_COOKIE,
  protectPreviewResponse,
} from '@/lib/site-content/preview-protection'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/zh/index' || pathname === '/zh/index.html') {
    const url = request.nextUrl.clone()
    url.pathname = '/zh'
    return NextResponse.redirect(url, { status: 308 })
  }
  if (pathname === '/index' || pathname === '/index.html') {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url, { status: 308 })
  }
  const hasPreview = request.cookies.has(PREVIEW_COOKIE)
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase()
  const canonicalHost = (process.env.SITE_CONTENT_DOMAIN || 'jiudingmachineryparts.com').trim().toLowerCase()

  const isAdminPublic =
    pathname === '/admin/login' ||
    pathname.startsWith('/admin/login/') ||
    pathname === '/admin/logout' ||
    pathname.startsWith('/admin/logout/')

  if (!isAdminPublic && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
    if (!request.cookies.get(SESSION_COOKIE)?.value) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/login'
      url.searchParams.set('reason', 'unauthorized')
      const response = NextResponse.redirect(url)
      protectPreviewResponse(response.headers, hasPreview)
      return response
    }
  }

  const hostDecision = evaluateHostSeoDecision({
    requestHost: host,
    canonicalHost,
    pathname,
    method: request.method,
  })

  if (hostDecision.action === 'redirect_permanent' && hostDecision.targetHost) {
    const targetUrl = new URL(`${pathname}${request.nextUrl.search}`, `https://${hostDecision.targetHost}`)
    const response = NextResponse.redirect(targetUrl, { status: hostDecision.statusCode ?? 308 })
    for (const [k, v] of Object.entries(hostDecision.headers)) response.headers.set(k, v)
    protectPreviewResponse(response.headers, hasPreview)
    return response
  }

  if (!isServiceGuardExcludedPath(pathname)) {
    const available = await isWebsiteServiceAvailable(request)
    if (!available) {
      const response = NextResponse.rewrite(new URL('/service-expired', request.url))
      for (const [k, v] of Object.entries(hostDecision.headers)) response.headers.set(k, v)
      protectPreviewResponse(response.headers, hasPreview)
      return response
    }
  }

  const response = NextResponse.next()
  for (const [k, v] of Object.entries(hostDecision.headers)) response.headers.set(k, v)
  protectPreviewResponse(response.headers, hasPreview)
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$).*)',
  ],
}
