import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, fetcher } from "@/lib/fetcher";
import { getSessionEndReason, type SessionEndReason } from "@/lib/action-result";
import type { AuthUser, UserInfoResponse } from "@/types/auth.types";

export interface AuthState {
  user: AuthUser | null;
  /**
   * Set when a token cookie exists but the backend rejected it (expired,
   * revoked by a login elsewhere or a password change, invalid, or the
   * account was disabled). The cookie must then be cleared.
   */
  sessionEnded: SessionEndReason | null;
}

/**
 * Current user from `GET /me`, memoised for the duration of one server
 * request so layouts and pages share a single backend call.
 */
export const getAuthState = cache(async (): Promise<AuthState> => {
  const cookieStore = await cookies();
  if (!cookieStore.get(AUTH_COOKIE_NAME)?.value) {
    return { user: null, sessionEnded: null };
  }

  try {
    const res = await fetcher<UserInfoResponse>("/me");
    return { user: res?.user ?? null, sessionEnded: null };
  } catch (error) {
    // Network/server errors are not treated as a logout: the token may
    // still be valid. Only a rejected token ends the session.
    return { user: null, sessionEnded: getSessionEndReason(error) };
  }
});
