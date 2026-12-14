import "server-only";
import AppError from "@/helpers/AppError";
import { cookies } from "next/headers";
import status from "http-status";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type FetchOptions<TBody = unknown> = Omit<RequestInit, "body" | "method"> & {
  method?: HttpMethod;
  body?: TBody;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new AppError(status.NOT_FOUND, "API_BASE_URL is not defined");
}

// export async function fetcher<TResponse = unknown, TBody = unknown>(
//   endpoint: string,
//   options: FetchOptions<TBody> = {},
// ): Promise<TResponse> {
//   const {
//     body,
//     headers: customHeaders,
//     method = "GET",
//     ...requestOptions
//   } = options;

//   const cookieStore = await cookies();
//   const token = cookieStore.get("token")?.value;
//   const isFormData = body instanceof FormData;

//   const headers = new Headers(customHeaders);

//   if (token) {
//     headers.set("Authorization", `Bearer ${token}`);
//   }

//   if (body !== undefined && !isFormData) {
//     headers.set("Content-Type", "application/json");
//   }

//   const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//     ...requestOptions,
//     method,
//     headers,
//     body:
//       body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
//     cache: "no-store",
//   });

//   const data = await response.json();

//   return data as TResponse;
// }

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
  const token = cookieStore.get("token")?.value;
  const isFormData = body instanceof FormData;

  const headers = new Headers(customHeaders);

  headers.set("Accept", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...requestOptions,
    method,
    headers,
    body:
      body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    const responseText = await response.text();

    console.error("Unexpected API response:", {
      endpoint,
      status: response.status,
      contentType,
      response: responseText.slice(0, 500),
    });

    if (!response.ok) {
      throw new AppError(
        response.status,
        responseText.slice(0, 500) ||
          response.statusText ||
          "API request failed",
      );
    }

    throw new Error(
      `Expected JSON but received ${contentType || "unknown content type"}`,
    );
  }

  const data = (await response.json()) as TResponse;

  if (!response.ok) {
    const errorData = data as {
      message?: unknown;
      error?: unknown;
      detail?: unknown;
    };
    const message =
      (typeof errorData?.message === "string" && errorData.message) ||
      (typeof errorData?.error === "string" && errorData.error) ||
      (typeof errorData?.detail === "string" && errorData.detail) ||
      response.statusText ||
      "API request failed";

    throw new AppError(response.status, message);
  }

  return data;
}
