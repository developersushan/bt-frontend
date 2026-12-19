import type { FieldErrors } from "@/types/api.types";

export interface AppErrorDetails {
  /** Machine-readable `error` code returned by the backend, e.g. "validation_failed". */
  code?: string | null;
  /** Field-level validation errors returned by the backend (`errors`). */
  errors?: FieldErrors;
  /** Seconds to wait before retrying (backend `retry_after` on HTTP 429). */
  retryAfter?: number | null;
}

export default class AppError extends Error {
  statusCode: number;
  code: string | null;
  errors: FieldErrors;
  retryAfter: number | null;

  constructor(
    statusCode: number,
    message: string,
    details: AppErrorDetails = {},
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = details.code ?? null;
    this.errors = details.errors ?? {};
    this.retryAfter = details.retryAfter ?? null;

    // captureStackTrace only exists in V8; this class is also used in the browser.
    if (typeof Error.captureStackTrace === "function") {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
