import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { UserRole } from "./lib/enum";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const AUTH_COOKIE_NAME = "token";

type AdminCheck =
  | { kind: "allowed" }
  | { kind: "not-admin" }
  | { kind: "session-ended"; reason: "expired" | "disabled" }
  | { kind: "unavailable" };

/**
 * Asks the backend who owns the token (GET /me). The proxy calls the API
 * directly instead of a Server Action: it must read the cookie from the
 * incoming request and cannot rely on Server Action cookie handling.
 */
const checkAdmin = async (token: string): Promise<AdminCheck> => {
  if (!API_BASE_URL) return { kind: "unavailable" };

  try {
    const res = await fetch(`${API_BASE_URL}/me`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (res.status === 401) {
      return { kind: "session-ended", reason: "expired" };
    }

    const body: unknown = await res.json().catch(() => null);
    const data =
      typeof body === "object" && body !== null
        ? (body as { error?: unknown; user?: { roles?: unknown } })
        : {};

    if (res.status === 403 && data.error === "account_disabled") {
      return { kind: "session-ended", reason: "disabled" };
    }
    if (!res.ok) return { kind: "unavailable" };

    const roles = Array.isArray(data.user?.roles) ? data.user.roles : [];
    return roles.includes(UserRole.ADMIN) || roles.includes(UserRole.SUPER_ADMIN)
      ? { kind: "allowed" }
      : { kind: "not-admin" };
  } catch {
    return { kind: "unavailable" };
  }
};

const redirectToLogin = (
  request: NextRequest,
  session?: "expired" | "disabled",
) => {
  const url = new URL("/", request.url);
  url.searchParams.set("auth", "login");
  if (session) url.searchParams.set("session", session);
  return NextResponse.redirect(url);
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (pathname === "/login" || pathname === "/register") {
    if (token) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    const url = new URL("/", request.url);
    url.searchParams.set("auth", pathname === "/login" ? "login" : "register");
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin")) {
    if (!token) {
      return redirectToLogin(request);
    }

    const result = await checkAdmin(token);

    switch (result.kind) {
      case "allowed":
        return NextResponse.next();
      case "session-ended": {
        const response = redirectToLogin(request, result.reason);
        response.cookies.delete(AUTH_COOKIE_NAME);
        return response;
      }
      case "not-admin":
      case "unavailable":
      default:
        // Fail closed: never render admin pages when the role is unknown.
        // The cookie is kept when the backend was only unreachable.
        return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/register"],
};
