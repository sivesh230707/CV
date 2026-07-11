import { NextRequest, NextResponse } from "next/server";
import { auth0 } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  // With Auth0 configured its middleware mounts /auth/* routes and keeps
  // sessions rolling; without it the app runs on the local dev session.
  if (auth0) return auth0.middleware(request);
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|svg|webp|ico)).*)",
  ],
};
