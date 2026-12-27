import { NextResponse } from "next/server";

// Route Handler (BFF): recebe e-mail, senha e opção "computador compartilhado",
// chama POST /auth/login na API, grava o refreshToken em cookie HttpOnly e devolve o accessToken.
export async function POST() {
  return NextResponse.json({ message: "Não implementado" }, { status: 501 });
}
