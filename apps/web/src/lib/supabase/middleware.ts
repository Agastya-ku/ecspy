import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { customFetch } from './mockFetch'

const AUTH_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify',
  '/api/auth/callback'
];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
      global: {
        fetch: customFetch
      }
    }
  )

  const { pathname } = request.nextUrl;

  // Allow next internals
  if (pathname.startsWith('/_next') || pathname.includes('.')) {
    return supabaseResponse;
  }

  const isAuthRoute = AUTH_ROUTES.some(route => pathname.startsWith(route));
  const isPublicRoute = pathname === '/' || isAuthRoute || pathname.startsWith('/api/') || pathname.startsWith('/demo');

  let user = null;
  if (!isPublicRoute) {
    try {
      const {
        data: { user: fetchedUser },
      } = await supabase.auth.getUser();
      user = fetchedUser;
    } catch (err) {
      console.warn("Supabase auth getUser failed in middleware:", err);
    }
  }

  if (!user && !isPublicRoute) {
    // Not logged in and trying to access a protected route
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Enforce trial limits check has been moved to frontend banner component

  if (user && isAuthRoute && !pathname.startsWith('/api/')) {
    // Logged in but trying to access login/register pages
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
