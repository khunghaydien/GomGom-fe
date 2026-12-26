import { clearAccessToken, getAccessToken } from "./auth-storage";
import type { ApiResponse } from "./types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export class ApiError extends Error {
  statusCode: number;
  errors: string[];

  constructor(message: string, statusCode: number, errors: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
  signal?: AbortSignal;
};

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers = new Headers();
  const token = getAccessToken();

  if (options.auth !== false && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body,
    signal: options.signal,
  });

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiError("Không đọc được phản hồi từ máy chủ", response.status);
  }

  if (response.status === 401) {
    clearAccessToken();
    unauthorizedHandler?.();
  }

  if (!response.ok || !payload.success) {
    const errors =
      payload.data &&
      typeof payload.data === "object" &&
      "errors" in payload.data &&
      Array.isArray((payload.data as { errors?: unknown }).errors)
        ? ((payload.data as { errors: string[] }).errors ?? [])
        : [];
    throw new ApiError(
      payload.message || "Yêu cầu thất bại",
      payload.statusCode || response.status,
      errors,
    );
  }

  return payload.data as T;
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.errors.length) {
      return `${error.message}: ${error.errors.join(", ")}`;
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Đã xảy ra lỗi";
}
