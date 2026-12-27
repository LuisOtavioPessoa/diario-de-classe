import { NextResponse } from "next/server";

// Route Handler (BFF): lê o refreshToken do cookie HttpOnly,
// chama POST /auth/refresh na API e devolve um novo accessToken em memória.
export async function POST() {
  return NextResponse.json({ message: "Não implementado" }, { status: 501 });
}
