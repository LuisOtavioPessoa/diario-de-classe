import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mesmo nome definido em src/lib/session-cookie.ts (sem importar next/headers no proxy).
const SESSION_COOKIE_NAME = "diario_refresh_token";

// Convenção do Next.js 16 (substitui middleware.ts).
// Faz apenas checagem otimista da presença do cookie HttpOnly nas áreas autenticadas;
// a validação real do token ocorre no back-end e nos Route Handlers de sessão.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(
    request.cookies.get(SESSION_COOKIE_NAME)?.value
  );

  if (pathname.startsWith("/turmas") && !hasSessionCookie) {
    const loginUrl = new URL("/entrar", request.url);
    loginUrl.searchParams.set("motivo", "sessao");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/turmas/:path*"],
};
