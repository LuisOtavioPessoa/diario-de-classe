import { NextResponse } from "next/server";
import { parseRetryAfter } from "@/lib/errors";
import {
  BACKEND_TIMEOUT_MS,
  SESSION_COOKIE_NAME,
  buildClearSessionCookieOptions,
  getBackendBaseUrl,
  readSessionRefreshToken,
} from "@/lib/session-cookie";
import type {
  ApiErrorPayload,
  ApiSuccessResponse,
  RefreshResponse,
} from "@/types/api";

export async function POST() {
  const refreshToken = await readSessionRefreshToken();

  if (!refreshToken) {
    const response = NextResponse.json(
      { message: "Sessão expirada" },
      { status: 401 }
    );
    response.cookies.set(
      SESSION_COOKIE_NAME,
      "",
      buildClearSessionCookieOptions()
    );
    return response;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);

  try {
    const backendResponse = await fetch(
      `${getBackendBaseUrl()}/api/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        signal: controller.signal,
        cache: "no-store",
      }
    );

    const payload = (await backendResponse.json().catch(() => null)) as
      | ApiSuccessResponse<RefreshResponse>
      | ApiErrorPayload
      | null;

    if (!backendResponse.ok) {
      const headers = new Headers();
      const rawRetryAfter = backendResponse.headers.get("Retry-After");
      const retryAfterSeconds = parseRetryAfter(rawRetryAfter);

      if (backendResponse.status === 429 && rawRetryAfter) {
        headers.set("Retry-After", rawRetryAfter);
      }

      const response = NextResponse.json(
        {
          message:
            (payload as ApiErrorPayload | null)?.message ?? "Sessão expirada",
          ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
        },
        { status: backendResponse.status, headers }
      );

      // Invalida o cookie local se o refresh token foi revogado ou expirou no servidor.
      if (backendResponse.status === 401) {
        response.cookies.set(
          SESSION_COOKIE_NAME,
          "",
          buildClearSessionCookieOptions()
        );
      }

      return response;
    }

    const accessToken = (payload as ApiSuccessResponse<RefreshResponse> | null)
      ?.data?.accessToken;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Resposta inesperada ao renovar a sessão." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        message:
          (payload as ApiSuccessResponse<RefreshResponse>).message ??
          "Token renovado com sucesso",
        data: { accessToken },
      },
      { status: 200 }
    );
  } catch (error) {
    const isAbort =
      error instanceof DOMException && error.name === "AbortError";

    return NextResponse.json(
      {
        message: isAbort
          ? "O servidor demorou mais do que o esperado para renovar a sessão."
          : "Não foi possível conectar ao servidor para renovar a sessão.",
      },
      { status: isAbort ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
