import AppError from "@/helpers/AppError";
import type {
  ActionFailure,
  ActionResult,
  ActionSuccess,
  FieldErrors,
} from "@/types/api.types";

/**
 * Helpers shared by Server Actions (server) and components (browser).
 * Keep this file free of server-only and client-only imports.
 */

/** Backend `error` codes that mean the current token no longer works. */
export const SESSION_END_CODES = {
  unauthenticated: "expired",
  account_disabled: "disabled",
} as const;

export type SessionEndReason =
  (typeof SESSION_END_CODES)[keyof typeof SESSION_END_CODES];

export const NETWORK_ERROR_CODE = "network_error";

/**
 * Frontend-only code for a backend 401 when no stored session was sent
 * (e.g. a guest). Kept apart from "unauthenticated" so guests are asked to
 * log in instead of being told their session ended.
 */
export const LOGIN_REQUIRED_CODE = "login_required";

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

export const actionSuccess = <TData>(
  data: TData,
  message = "",
): ActionSuccess<TData> => ({ ok: true, status: "success", message, data });

/** Builds a failure result, e.g. for client-side (Zod) validation errors. */
export const actionError = (
  message: string,
  details: Partial<Omit<ActionFailure, "ok" | "status" | "message">> = {},
): ActionFailure => ({
  ok: false,
  status: "error",
  statusCode: details.statusCode ?? 422,
  code: details.code ?? null,
  message,
  errors: details.errors ?? {},
  retryAfter: details.retryAfter ?? null,
});

/** Converts anything thrown inside a Server Action into a failure result. */
export const toActionFailure = (
  error: unknown,
  fallbackMessage = GENERIC_ERROR_MESSAGE,
): ActionFailure => {
  if (error instanceof AppError) {
    return actionError(error.message || fallbackMessage, {
      statusCode: error.statusCode,
      code: error.code,
      errors: error.errors,
      retryAfter: error.retryAfter,
    });
  }

  // Unknown errors may carry internal details: never forward their message.
  return actionError(fallbackMessage, { statusCode: 500 });
};

/**
 * Returns the data of a successful result or throws an AppError that keeps
 * the backend status, code and field errors. Use it in `queryFn` /
 * `mutationFn`: an error thrown in the browser keeps its message.
 */
export const unwrapActionResult = <TData>(result: ActionResult<TData>): TData => {
  if (result.ok) {
    return result.data;
  }

  throw new AppError(result.statusCode, result.message, {
    code: result.code,
    errors: result.errors,
    retryAfter: result.retryAfter,
  });
};

export const firstFieldError = (errors: FieldErrors): string | null => {
  for (const messages of Object.values(errors)) {
    const first = Array.isArray(messages) ? messages[0] : undefined;
    if (typeof first === "string" && first.length > 0) {
      return first;
    }
  }
  return null;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Returns why the session ended if `value` is a failed result or AppError
 * whose backend code means the token was rejected; otherwise null.
 */
export const getSessionEndReason = (value: unknown): SessionEndReason | null => {
  let code: unknown = null;

  if (value instanceof AppError) {
    code = value.code;
  } else if (isRecord(value) && value.ok === false) {
    code = value.code;
  }

  if (code === "unauthenticated" || code === "account_disabled") {
    return SESSION_END_CODES[code];
  }
  return null;
};
