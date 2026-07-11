import "server-only";
import { Auth0Client } from "@auth0/nextjs-auth0/server";
import { services } from "@/lib/env";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  picture?: string;
  /** True when running on the local dev session (Auth0 not configured). */
  isDevSession: boolean;
};

/** Instantiated only when Auth0 credentials exist — the client throws otherwise. */
export const auth0 = services.auth0 ? new Auth0Client() : null;

const DEV_USER: AppUser = {
  id: "dev|local-user",
  name: "Alex Carter",
  email: "alex@example.com",
  isDevSession: true,
};

/** The signed-in user, or null when signed out. Dev session signs everyone in. */
export async function getUser(): Promise<AppUser | null> {
  if (!auth0) return DEV_USER;
  const session = await auth0.getSession();
  if (!session?.user) return null;
  return {
    id: session.user.sub,
    name: session.user.name ?? session.user.email ?? "User",
    email: session.user.email ?? "",
    picture: session.user.picture,
    isDevSession: false,
  };
}

/** Like getUser but throws — for server actions that require auth. */
export async function requireUser(): Promise<AppUser> {
  const user = await getUser();
  if (!user) throw new Error("Not authenticated");
  return user;
}

export function loginUrl(returnTo = "/dashboard"): string {
  return services.auth0
    ? `/auth/login?returnTo=${encodeURIComponent(returnTo)}`
    : returnTo;
}

export function logoutUrl(): string {
  return services.auth0 ? "/auth/logout" : "/";
}
