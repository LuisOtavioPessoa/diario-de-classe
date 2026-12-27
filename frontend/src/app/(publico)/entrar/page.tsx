import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Entrar — Diário de Classe",
  description: "Acesse suas turmas e pareceres mensais no Diário de Classe.",
};

interface EntrarPageProps {
  searchParams: Promise<{ motivo?: string | string[] }>;
}

export default async function EntrarPage({ searchParams }: EntrarPageProps) {
  const params = await searchParams;
  const motivo = Array.isArray(params.motivo) ? params.motivo[0] : params.motivo;

  return (
    <AuthShell>
      <LoginForm showSessionExpiredAlert={motivo === "sessao"} />
    </AuthShell>
  );
}
