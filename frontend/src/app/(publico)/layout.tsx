import type { ReactNode } from "react";

// Layout compartilhado das telas públicas de autenticação (/entrar e /cadastrar).
export default function PublicoLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
