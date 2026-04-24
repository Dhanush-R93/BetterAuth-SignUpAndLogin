import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
    
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  console.log("Session : ",session);
  
  if (!session) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }
  NextResponse.next();
}

// Alternatively, you can use a default export:
// export default function proxy(request: NextRequest) { ... }

export const config = {
  matcher: "/dashboard/:path*",
};
