export interface ApiResponse<TData> {
  success: boolean;
  message: string;
  data: TData;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totolPages: number;
}

export interface ApiErrorResponse {
  success: boolean;
  message: string;
}

/** Laravel validation errors: `{ field: ["message", ...] }`. */
export type FieldErrors = Record<string, string[]>;

/**
 * Result returned by every Server Action. Expected API errors are returned as
 * values (not thrown) so their details survive production builds, where
 * Next.js hides the message of errors thrown from Server Functions.
 */
export interface ActionSuccess<TData> {
  ok: true;
  status: "success";
  message: string;
  data: TData;
}

export interface ActionFailure {
  ok: false;
  status: "error";
  /** HTTP status from the backend; 0 when the backend could not be reached. */
  statusCode: number;
  /** Backend `error` code, e.g. "unauthenticated", "account_disabled", "validation_failed". */
  code: string | null;
  message: string;
  errors: FieldErrors;
  retryAfter: number | null;
}

export type ActionResult<TData> = ActionSuccess<TData> | ActionFailure;