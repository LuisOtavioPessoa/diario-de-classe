import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Criar conta — Diário de Classe",
  description: "Cadastro de professor no Diário de Classe.",
};

export default function CadastrarPage() {
  return (
    <AuthShell>
      <RegisterForm />
    </AuthShell>
  );
}
