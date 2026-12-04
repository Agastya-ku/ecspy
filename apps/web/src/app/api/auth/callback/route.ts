import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') || '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      // Create a URL pointing to the Next.js app, maintaining the original scheme and host
      const responseUrl = new URL(requestUrl.href);
      responseUrl.pathname = next;
      responseUrl.search = ''; // clear search params
      
      return NextResponse.redirect(responseUrl);
    }
  }

  // return the user to an error page with instructions
  const errorUrl = new URL(request.url);
  errorUrl.pathname = '/login';
  errorUrl.searchParams.set('error', 'Authentication failed');
  return NextResponse.redirect(errorUrl);
}
