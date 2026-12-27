import type { ApiErrorPayload, ApiSuccessResponse, RefreshResponse } from "@/types/api";
import {
  ApiError,
  parseRetryAfter,
  translateApiError,
  type ApiErrorContext,
} from "./errors";

export const COLD_START_THRESHOLD_MS = 5_000;
export const REQUEST_TIMEOUT_MS = 70_000;

// Access token armazenado EXCLUSIVAMENTE em memória (nunca em localStorage/sessionStorage).
let memoryAccessToken: string | null = null;

// Promise compartilhada para evitar múltiplas renovações simultâneas em 401.
let refreshInFlight: Promise<string | null> | null = null;

// Callback opcional para redirecionar o usuário quando a sessão não puder ser renovada.
let onSessionExpiredHandler: (() => void) | null = null;

export function getAccessToken(): string | null {
  return memoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  memoryAccessToken = token;
}

export function clearAccessToken(): void {
  memoryAccessToken = null;
}

export function setOnSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpiredHandler = handler;
}

export function getPublicApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: unknown;
  headers?: Record<string, string>;
  requiresAuth?: boolean;
  errorContext?: ApiErrorContext;
  timeoutMs?: number;
  signal?: AbortSignal;
  onSlowRequest?: () => void;
  _hasRetriedAuth?: boolean;
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    const text = await response.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/session/refresh", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        clearAccessToken();
        return null;
      }

      const payload =
        await parseJsonSafe<ApiSuccessResponse<RefreshResponse>>(response);
      const nextToken = payload?.data?.accessToken ?? null;

      setAccessToken(nextToken);
      return nextToken;
    } catch {
      clearAccessToken();
      return null;
    } finally {
      clearTimeout(timer);
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    headers = {},
    requiresAuth = false,
    errorContext = "default",
    timeoutMs = REQUEST_TIMEOUT_MS,
    signal,
    onSlowRequest,
    _hasRetriedAuth = false,
  } = options;

  const controller = new AbortController();
  let timedOut = false;

  const abortFromCaller = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", abortFromCaller, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const slowTimerId = onSlowRequest
    ? setTimeout(() => {
        onSlowRequest();
      }, COLD_START_THRESHOLD_MS)
    : null;

  try {
    const requestHeaders: Record<string, string> = {
      Accept: "application/json",
      ...headers,
    };

    if (body !== undefined) {
      requestHeaders["Content-Type"] = "application/json";
    }

    if (requiresAuth && memoryAccessToken) {
      requestHeaders.Authorization = `Bearer ${memoryAccessToken}`;
    }

    const response = await fetch(url, {
      method,
      credentials: url.startsWith("/") ? "same-origin" : "omit",
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (response.status === 401 && requiresAuth && !_hasRetriedAuth) {
      const renewedToken = await refreshAccessToken();

      if (renewedToken) {
        return apiRequest<T>(url, {
          ...options,
          _hasRetriedAuth: true,
        });
      }

      clearAccessToken();
      if (onSessionExpiredHandler) {
        onSessionExpiredHandler();
      } else if (typeof window !== "undefined") {
        window.location.replace("/entrar?motivo=sessao");
      }

      throw translateApiError(401, null, undefined, "session");
    }

    if (!response.ok) {
      const payload = await parseJsonSafe<ApiErrorPayload>(response);
      const retryAfterSeconds = parseRetryAfter(
        response.headers.get("Retry-After")
      );

      throw translateApiError(
        response.status,
        payload,
        retryAfterSeconds,
        errorContext
      );
    }

    const data = await parseJsonSafe<T>(response);
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (timedOut) {
      throw new ApiError({
        status: 0,
        message:
          "O servidor demorou mais do que o esperado para responder. Tente novamente em instantes.",
        isTimeoutError: true,
      });
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError({
        status: 0,
        message: "Solicitação cancelada.",
        isNetworkError: true,
      });
    }

    throw new ApiError({
      status: 0,
      message:
        "Não foi possível conectar ao servidor. Verifique sua conexão e se a API está em execução.",
      isNetworkError: true,
    });
  } finally {
    clearTimeout(timeoutId);
    if (slowTimerId) clearTimeout(slowTimerId);
    if (signal) signal.removeEventListener("abort", abortFromCaller);
  }
}
