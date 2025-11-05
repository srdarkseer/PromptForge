import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    // You can add additional middleware logic here if needed
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token, // User is authorized if token exists
    },
    pages: {
      signIn: "/auth/signin", // Redirect to custom signin page
    },
  }
)

// Protect these routes
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/prompts/:path*",
    "/tests/:path*",
  ],
}

