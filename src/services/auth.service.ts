"use server";
import AppError from "@/helpers/AppError";
import { deleteCookie, setCookie } from "@/lib/cookieUtlis";
import { AUTH_COOKIE_NAME, fetcher } from "@/lib/fetcher";
import { getAuthState } from "@/lib/auth-session";
import {
  actionError,
  actionSuccess,
  getSessionEndReason,
  toActionFailure,
} from "@/lib/action-result";
import {
  changePasswordZodSchema,
  IChangePasswordPayload,
  ILoginPayload,
  IRegisterPayload,
  loginZodSchema,
  registerZodSchema,
  updateProfile,
  UpdateProfilePayload,
} from "@/zod/auth.validation";
import type {
  AuthTokenResponse,
  UserInfoResponse,
} from "@/types/auth.types";
import type { ActionResult } from "@/types/api.types";
import status from "http-status";
import { UserRole } from "@/lib/enum";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new AppError(status.NOT_FOUND, "API_BASE_URL is not defined");
}

type BackendMessage = { status?: string; message?: string };

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

const isAdminRole = (roles: string[]) =>
  roles.includes(UserRole.ADMIN) || roles.includes(UserRole.SUPER_ADMIN);

/** Best-effort revoke of a token we decided not to keep. */
const revokeToken = async (token: string) => {
  try {
    await fetcher("/logout", { method: "POST", headers: bearer(token) });
  } catch {
    // The token expires on its own (backend TTL: 7 days).
  }
};

export const loginAction = async (
  payload: ILoginPayload,
): Promise<ActionResult<{ redirectTo: string }>> => {
  const parsedPayload = loginZodSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return actionError(
      parsedPayload.error.issues[0]?.message ?? "Invalid Input",
    );
  }

  const { phone, password, rememberMe } = parsedPayload.data;

  let token: string;
  let message: string;
  try {
    const res = await fetcher<AuthTokenResponse>("/login", {
      method: "POST",
      body: { phone, password },
    });
    if (!res?.token) {
      return actionError(res?.message || "লগইন ব্যর্থ হয়েছে", {
        statusCode: status.BAD_GATEWAY,
      });
    }
    token = res.token;
    message = res.message || "Logged in successfully";
  } catch (error) {
    return toActionFailure(error, "Something went wrong during login");
  }

  // Confirm the new token works (and read the roles) before storing it.
  try {
    const me = await fetcher<UserInfoResponse>("/me", {
      headers: bearer(token),
    });
    await setCookie(AUTH_COOKIE_NAME, token, rememberMe);

    return actionSuccess(
      { redirectTo: isAdminRole(me.user.roles ?? []) ? "/admin" : "/" },
      message,
    );
  } catch (error) {
    await revokeToken(token);
    return toActionFailure(error, "Could not load your account. Please try again.");
  }
};

export const registerAction = async (
  payload: IRegisterPayload,
): Promise<ActionResult<{ redirectTo: string }>> => {
  const parsedPayload = registerZodSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return actionError(
      parsedPayload.error.issues[0]?.message ?? "Invalid Input",
    );
  }

  const { phone, password, password_confirmation, rememberMe } =
    parsedPayload.data;

  try {
    const res = await fetcher<AuthTokenResponse>("/register", {
      method: "POST",
      body: { phone, password, password_confirmation },
    });
    if (!res?.token) {
      return actionError(res?.message || "রেজিস্ট্রার ব্যর্থ হয়েছে", {
        statusCode: status.BAD_GATEWAY,
      });
    }
    await setCookie(AUTH_COOKIE_NAME, res.token, rememberMe);

    return actionSuccess(
      { redirectTo: "/" },
      res.message || "Registered successfully",
    );
  } catch (error) {
    return toActionFailure(error, "Something went wrong during register");
  }
};

/** `GET /me` for the current request, or null when signed out. */
export async function getUserInfo(): Promise<UserInfoResponse | null> {
  const { user } = await getAuthState();
  return user ? { user } : null;
}

/** Deletes the auth cookie after the backend rejected the session. */
export async function clearSessionAction(): Promise<void> {
  await deleteCookie(AUTH_COOKIE_NAME);
}

export async function logoutAction(): Promise<ActionResult<null>> {
  try {
    const res = await fetcher<BackendMessage>("/logout", { method: "POST" });
    return actionSuccess(null, res?.message || "Logged out successfully");
  } catch (error) {
    // A rejected token means the session was already over.
    if (getSessionEndReason(error)) {
      return actionSuccess(null, "Logged out successfully");
    }
    return toActionFailure(
      error,
      "Signed out on this device, but the server could not be reached.",
    );
  } finally {
    await deleteCookie(AUTH_COOKIE_NAME);
  }
}

export const changePasswordAction = async (
  payload: IChangePasswordPayload,
): Promise<ActionResult<null>> => {
  const parsedPayload = changePasswordZodSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return actionError(
      parsedPayload.error.issues[0]?.message || "Invalid Input",
    );
  }

  try {
    const response = await fetcher<BackendMessage>(
      `/user/personal-center/change-password`,
      {
        method: "POST",
        body: parsedPayload.data,
      },
    );
    return actionSuccess(null, response?.message || "Password changed successfully");
  } catch (error) {
    return toActionFailure(error, "Failed to change password");
  }
};

export const profileUpdateAction = async (
  payload: UpdateProfilePayload,
): Promise<ActionResult<null>> => {
  const parsedPayload = updateProfile.safeParse(payload);
  if (!parsedPayload.success) {
    return actionError(
      parsedPayload.error.issues[0]?.message || "Invalid Input",
    );
  }

  try {
    const response = await fetcher<BackendMessage>(
      "/user/personal-center/update-profile",
      {
        method: "POST",
        body: parsedPayload.data,
      },
    );
    return actionSuccess(null, response?.message || "Profile updated successfully");
  } catch (error) {
    return toActionFailure(error, "Failed to update profile");
  }
};
