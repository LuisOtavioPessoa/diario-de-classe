import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "diario_refresh_token";
export const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7;
export const BACKEND_TIMEOUT_MS = 70_000;

export function getBackendBaseUrl(): string {
  const url =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3000";

  return url.replace(/\/+$/, "");
}

export function buildSessionCookieOptions(sharedComputer: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Computador compartilhado -> cookie de sessão (expira ao fechar a janela).
    // Caso contrário -> persiste por até 7 dias (mesmo TTL do refresh token no back-end).
    ...(sharedComputer ? {} : { maxAge: SEVEN_DAYS_IN_SECONDS }),
  };
}

export function buildClearSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}

export async function readSessionRefreshToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}
