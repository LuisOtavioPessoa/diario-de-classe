import { NextResponse } from "next/server";

// Route Handler (BFF): revoga o refreshToken na API (POST /auth/logout) e remove o cookie HttpOnly.
export async function POST() {
  return NextResponse.json({ message: "Não implementado" }, { status: 501 });
}
