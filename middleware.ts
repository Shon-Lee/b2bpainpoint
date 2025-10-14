import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Define paths that require premium access
const PREMIUM_PATHS = [
  '/search',
  '/career/',
];

export async function middleware(request: NextRequest) {
  // Get the pathname from the URL
  const path = request.nextUrl.pathname;
  
  // Check if this is a protected path
  const isProtectedPath = PREMIUM_PATHS.some(prefix => 
    path === prefix || path.startsWith(prefix)
  );
  
  if (isProtectedPath) {
    // Get the NextAuth session token
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    
    // Check if user has premium role
    const isPremiumUser = token && (
      token.role === 'premium1' || 
      token.role === 'premium2' || 
      token.role === 'admin'
    );
    
    // If not authenticated, redirect to login
    if (!token) {
      const url = new URL('/login', request.url);
      url.searchParams.set('callbackUrl', request.url);
      return NextResponse.redirect(url);
    }
    
    // If authenticated but not premium, redirect to pricing
    if (!isPremiumUser) {
      const url = new URL('/#pricing', request.url);
      url.searchParams.set('message', 'premium-required');
      return NextResponse.redirect(url);
    }
  }
  
  // Continue with the request if premium access is granted or not needed
  return NextResponse.next();
}

// Configure middleware to run only on specific paths
export const config = {
  matcher: [
    '/search/:path*',
    '/career/:path*',
  ],
};