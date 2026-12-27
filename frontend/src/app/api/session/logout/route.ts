import { NextResponse } from "next/server";
import {
  BACKEND_TIMEOUT_MS,
  SESSION_COOKIE_NAME,
  buildClearSessionCookieOptions,
  getBackendBaseUrl,
  readSessionRefreshToken,
} from "@/lib/session-cookie";

export async function POST() {
  const refreshToken = await readSessionRefreshToken();

  if (refreshToken) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);

    try {
      await fetch(`${getBackendBaseUrl()}/api/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        signal: controller.signal,
        cache: "no-store",
      });
    } catch {
      // Mesmo se a API estiver indisponível, o cookie local deve ser removido.
    } finally {
      clearTimeout(timeoutId);
    }
  }

  const response = NextResponse.json(
    { message: "Logout realizado com sucesso" },
    { status: 200 }
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    "",
    buildClearSessionCookieOptions()
  );

  return response;
}
