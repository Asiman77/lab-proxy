import { NextResponse } from "next/server";

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"]
};

export async function proxy(request) {
  const cookieHeader = request.headers.get("cookie");

  // If no cookie header at all, redirect to auth (fast-fail)
  if (!cookieHeader) {
    return NextResponse.redirect(new URL('/auth', request.url));
  }

  // Validate token with backend by forwarding the cookie header
  try {
    const res = await fetch('http://localhost:8080/api/me', {
      method: 'GET',
      headers: { cookie: cookieHeader },
    });

    if (!res.ok) {
      return NextResponse.redirect(new URL('/auth', request.url));
    }

    const user = await res.json();

    // Enforce ADMIN role for /admin
    const pathname = new URL(request.url).pathname;
    if (pathname.startsWith('/admin') && user?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // Allow the request through
    return NextResponse.next();
  } catch (err) {
    return NextResponse.redirect(new URL('/auth', request.url));
  }
}
