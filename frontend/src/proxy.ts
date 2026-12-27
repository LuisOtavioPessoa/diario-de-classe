import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Convenção do Next.js 16 (substitui middleware.ts).
// Fará a checagem otimista do cookie de sessão para redirecionar entre
// rotas públicas (/entrar, /cadastrar) e áreas autenticadas (/turmas).
export function proxy(_request: NextRequest) {
  return NextResponse.next();
}
