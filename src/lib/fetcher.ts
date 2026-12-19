import "server-only";
import AppError from "@/helpers/AppError";
import { cookies } from "next/headers";
import status from "http-status";
import type { FieldErrors } from "@/types/api.types";
import {
  firstFieldError,
  LOGIN_REQUIRED_CODE,
  NETWORK_ERROR_CODE,
} from "@/lib/action-result";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type FetchOptions<TBody = unknown> = Omit<RequestInit, "body" | "method"> & {
  method?: HttpMethod;
  body?: TBody;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new AppError(status.NOT_FOUND, "API_BASE_URL is not defined");
}

export const AUTH_COOKIE_NAME = "token";

/** Backend `error` codes meaning the token was rejected (see backend bootstrap/app.php, EnsureUserIsActive). */
const REJECTED_TOKEN_CODES = new Set(["unauthenticated", "account_disabled"]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Keeps only well-formed Laravel validation errors: `{ field: string[] }`. */
const parseFieldErrors = (value: unknown): FieldErrors => {
  if (!isRecord(value)) return {};

  const errors: FieldErrors = {};
  for (const [field, messages] of Object.entries(value)) {
    const list = (Array.isArray(messages) ? messages : [messages]).filter(
      (message): message is string => typeof message === "string",
    );
    if (list.length > 0) errors[field] = list;
  }
  return errors;
};

const parseRetryAfter = (value: unknown): number | null => {
  const seconds = typeof value === "string" ? Number(value) : value;
  return typeof seconds === "number" && Number.isFinite(seconds)
    ? seconds
    : null;
};

const fallbackMessage = (statusCode: number, retryAfter: number | null) => {
  if (statusCode === status.TOO_MANY_REQUESTS) {
    return retryAfter
      ? `Too many requests. Please try again in ${retryAfter} seconds.`
      : "Too many requests. Please try again later.";
  }
  if (statusCode >= 500) {
    return "Server error. Please try again later.";
  }
  return "The request could not be completed. Please try again.";
};

/** Builds an AppError from a non-2xx JSON body without losing backend details. */
const toApiError = (statusCode: number, body: unknown): AppError => {
  const data = isRecord(body) ? body : {};
  const errors = parseFieldErrors(data.errors);
  const code = typeof data.error === "string" ? data.error : null;
  const retryAfter = parseRetryAfter(data.retry_after);
  const message =
    // The first field error is more specific than the generic 422 message,
    // and some backend 422 responses have no `message` at all.
    firstFieldError(errors) ||
    (typeof data.message === "string" && data.message) ||
    fallbackMessage(statusCode, retryAfter);

  return new AppError(statusCode, message, { code, errors, retryAfter });
};

/**
 * Deletes the auth cookie after the backend rejected the token. Cookies can
 * only be changed in Server Actions and Route Handlers; during a Server
 * Component render this is a no-op and the client clears the cookie instead
 * (see SessionWatcher).
 */
const clearRejectedToken = async () => {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_COOKIE_NAME);
  } catch {
    // Not in a Server Action / Route Handler.
  }
};

export async function fetcher<TResponse = unknown, TBody = unknown>(
  endpoint: string,
  options: FetchOptions<TBody> = {},
): Promise<TResponse> {
  const {
    body,
    headers: customHeaders,
    method = "GET",
    ...requestOptions
  } = options;

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const isFormData = body instanceof FormData;

  const headers = new Headers(customHeaders);

  headers.set("Accept", "application/json");

  // An explicit Authorization header (e.g. the token just returned by /login)
  // takes precedence over the cookie.
  const usesCookieToken = !headers.has("Authorization") && Boolean(cookieToken);
  if (usesCookieToken) {
    headers.set("Authorization", `Bearer ${cookieToken}`);
  }

  if (body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...requestOptions,
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new AppError(
      0,
      "Unable to reach the server. Please check your connection and try again.",
      { code: NETWORK_ERROR_CODE },
    );
  }

  const contentType = response.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    // Never log or forward the body: it may be an HTML debug page.
    console.error("Unexpected API response type", {
      method,
      endpoint,
      status: response.status,
      contentType,
    });

    throw new AppError(
      response.ok ? status.BAD_GATEWAY : response.status,
      fallbackMessage(response.ok ? status.BAD_GATEWAY : response.status, null),
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new AppError(
      status.BAD_GATEWAY,
      fallbackMessage(status.BAD_GATEWAY, null),
    );
  }

  if (!response.ok) {
    const error = toApiError(response.status, data);

    if (error.code && REJECTED_TOKEN_CODES.has(error.code)) {
      if (usesCookieToken) {
        // The stored session is no longer valid.
        await clearRejectedToken();
      } else if (error.code === "unauthenticated") {
        // No stored session was sent (guest, or an explicit token): this is
        // "please log in", not "your session ended".
        error.code = LOGIN_REQUIRED_CODE;
      }
    }

    throw error;
  }

  return data as TResponse;
}
