import type { ApiErrorPayload, ZodErrorIssue } from "@/types/api";

export type ApiErrorContext = "login" | "register" | "session" | "default";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;
  readonly retryAfterSeconds?: number;
  readonly isNetworkError: boolean;
  readonly isTimeoutError: boolean;
  readonly rawMessage?: string;

  constructor(params: {
    status: number;
    message: string;
    fieldErrors?: Record<string, string>;
    retryAfterSeconds?: number;
    isNetworkError?: boolean;
    isTimeoutError?: boolean;
    rawMessage?: string;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.fieldErrors = params.fieldErrors ?? {};
    this.retryAfterSeconds = params.retryAfterSeconds;
    this.isNetworkError = params.isNetworkError ?? false;
    this.isTimeoutError = params.isTimeoutError ?? false;
    this.rawMessage = params.rawMessage;
  }
}

export function parseRetryAfter(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;

  const trimmed = headerValue.trim();
  if (!trimmed) return undefined;

  // Formato em segundos (ex.: "120")
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
  }

  // Formato HTTP-date (ex.: "Wed, 21 Oct 2015 07:28:00 GMT")
  const targetMs = Date.parse(trimmed);
  if (!Number.isNaN(targetMs)) {
    const diffSeconds = Math.ceil((targetMs - Date.now()) / 1000);
    return diffSeconds > 0 ? diffSeconds : undefined;
  }

  return undefined;
}

export function formatRetryAfter(seconds: number): string {
  if (seconds <= 0) return "alguns instantes";
  if (seconds < 60) {
    return `${seconds} segundo${seconds === 1 ? "" : "s"}`;
  }

  const minutes = Math.floor(seconds / 60);
  const restSeconds = seconds % 60;

  if (restSeconds === 0) {
    return `${minutes} minuto${minutes === 1 ? "" : "s"}`;
  }

  return `${minutes} min e ${restSeconds} s`;
}

export function extractFieldErrors(
  issues?: ZodErrorIssue[]
): Record<string, string> {
  if (!issues || issues.length === 0) return {};

  const map: Record<string, string> = {};

  for (const issue of issues) {
    // O validate.middleware do back-end encapsula { body, params, query },
    // portanto path normalmente vem como ["body", "email"].
    const rawKey =
      issue.path.length >= 2 && issue.path[0] === "body"
        ? issue.path[1]
        : issue.path[0];

    if (typeof rawKey === "string" && rawKey && !map[rawKey]) {
      map[rawKey] = issue.message;
    }
  }

  return map;
}

export function isDuplicateEmailError(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.status !== 409) {
    return false;
  }

  const text = (error.rawMessage ?? error.message).toLowerCase();
  return /e-?mail/.test(text);
}

export function translateApiError(
  status: number,
  payload: ApiErrorPayload | null,
  retryAfterSeconds?: number,
  context: ApiErrorContext = "default"
): ApiError {
  const rawMessage = payload?.message ?? payload?.error;
  const fieldErrors = extractFieldErrors(payload?.errors);
  const effectiveRetryAfter = retryAfterSeconds ?? payload?.retryAfterSeconds;

  if (status === 400) {
    return new ApiError({
      status,
      message:
        Object.keys(fieldErrors).length > 0
          ? "Revise os campos destacados antes de continuar."
          : rawMessage || "Os dados enviados são inválidos.",
      fieldErrors,
      rawMessage,
    });
  }

  if (status === 401) {
    if (context === "login") {
      return new ApiError({
        status,
        message: "Confira os dados digitados e tente novamente.",
        rawMessage,
      });
    }

    return new ApiError({
      status,
      message:
        "Sua sessão expirou ou foi aberta em outro aparelho. Entre novamente para continuar.",
      rawMessage,
    });
  }

  if (status === 409) {
    if (context === "register" && rawMessage && /e-?mail/i.test(rawMessage)) {
      return new ApiError({
        status,
        message: "Este e-mail já está cadastrado.",
        rawMessage,
      });
    }

    return new ApiError({
      status,
      message: rawMessage || "Não foi possível concluir por conflito de dados.",
      rawMessage,
    });
  }

  if (status === 429) {
    const message = effectiveRetryAfter
      ? `Aguarde ${formatRetryAfter(effectiveRetryAfter)} antes de tentar novamente.`
      : "Aguarde alguns minutos antes de tentar novamente.";

    return new ApiError({
      status,
      message,
      retryAfterSeconds: effectiveRetryAfter,
      rawMessage,
    });
  }

  if (status >= 500) {
    return new ApiError({
      status,
      message:
        "O servidor encontrou um problema momentâneo. Tente novamente em instantes.",
      rawMessage,
    });
  }

  return new ApiError({
    status,
    message: rawMessage || "Não foi possível concluir a solicitação.",
    rawMessage,
  });
}
