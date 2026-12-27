import { NextResponse } from "next/server";
import { z } from "zod";
import { parseRetryAfter } from "@/lib/errors";
import {
  BACKEND_TIMEOUT_MS,
  SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  getBackendBaseUrl,
} from "@/lib/session-cookie";
import type {
  ApiErrorPayload,
  ApiSuccessResponse,
  LoginResponseBackend,
} from "@/types/api";

const bffLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Digite um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
  sharedComputer: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const parsed = bffLoginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Erro de validação", errors: parsed.error.issues },
      { status: 400 }
    );
  }

  const { email, password, sharedComputer } = parsed.data;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);

  try {
    const backendResponse = await fetch(`${getBackendBaseUrl()}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
      signal: controller.signal,
      cache: "no-store",
    });

    const payload = (await backendResponse.json().catch(() => null)) as
      | ApiSuccessResponse<LoginResponseBackend>
      | ApiErrorPayload
      | null;

    if (!backendResponse.ok) {
      const headers = new Headers();
      const rawRetryAfter = backendResponse.headers.get("Retry-After");
      const retryAfterSeconds = parseRetryAfter(rawRetryAfter);

      if (backendResponse.status === 429 && rawRetryAfter) {
        headers.set("Retry-After", rawRetryAfter);
      }

      const errorBody: ApiErrorPayload = {
        message:
          (payload as ApiErrorPayload | null)?.message ??
          "Não foi possível realizar o login.",
        ...(Array.isArray((payload as ApiErrorPayload | null)?.errors)
          ? { errors: (payload as ApiErrorPayload).errors }
          : {}),
        ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
      };

      return NextResponse.json(errorBody, {
        status: backendResponse.status,
        headers,
      });
    }

    const successData = (payload as ApiSuccessResponse<LoginResponseBackend> | null)
      ?.data;

    if (
      !successData?.accessToken ||
      !successData?.refreshToken ||
      !successData?.user
    ) {
      return NextResponse.json(
        { message: "Resposta inesperada do servidor de autenticação." },
        { status: 502 }
      );
    }

    // Nunca expõe o refreshToken no JSON retornado ao navegador.
    const response = NextResponse.json(
      {
        message:
          (payload as ApiSuccessResponse<LoginResponseBackend>).message ??
          "Login realizado com sucesso",
        data: {
          accessToken: successData.accessToken,
          user: successData.user,
        },
      },
      { status: 200 }
    );

    response.cookies.set(
      SESSION_COOKIE_NAME,
      successData.refreshToken,
      buildSessionCookieOptions(sharedComputer)
    );

    return response;
  } catch (error) {
    const isAbort =
      error instanceof DOMException && error.name === "AbortError";

    return NextResponse.json(
      {
        message: isAbort
          ? "O servidor demorou mais do que o esperado para responder."
          : "Não foi possível conectar ao servidor de autenticação.",
      },
      { status: isAbort ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
