"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthAlert } from "./auth-alert";
import { PasswordField } from "./password-field";
import { SharedComputerCheckbox } from "./shared-computer-checkbox";

interface LoginFormProps {
  showSessionExpiredAlert?: boolean;
}

export function LoginForm({ showSessionExpiredAlert = false }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sharedComputer, setSharedComputer] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Etapa exclusivamente visual: sem envio real nem integração com API.
    event.preventDefault();
  }

  return (
    <div className="w-full max-w-[400px]">
      <div className="sm:bg-papel sm:border sm:border-borda-folha sm:rounded-[6px] sm:p-8">
        <header className="mb-6">
          <h1 className="text-[25px] sm:text-[28px] font-bold tracking-tight text-grafite leading-tight">
            Entrar
          </h1>
          <p className="text-[14px] text-grafite-suave mt-1.5">
            Acesse suas turmas e pareceres mensais.
          </p>
        </header>

        {showSessionExpiredAlert ? (
          <AuthAlert
            variant="sessao"
            title="Sua sessão expirou ou foi aberta em outro aparelho."
          >
            <p>
              Entre novamente para continuar. Se havia um parecer em andamento
              nesta janela, o rascunho foi preservado.
            </p>
          </AuthAlert>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-[14px] font-bold text-grafite mb-1.5"
            >
              E-mail
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="marina@escola.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="almaco-input"
            />
          </div>

          <PasswordField
            id="login-password"
            name="password"
            label="Senha"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            value={password}
            onChange={setPassword}
          />

          <SharedComputerCheckbox
            id="shared-login"
            checked={sharedComputer}
            onChange={setSharedComputer}
          />

          <button
            type="submit"
            className="almaco-btn-primary almaco-focus w-full flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            Entrar
          </button>
        </form>

        <footer className="mt-6 pt-5 border-t border-pauta text-[14px] text-grafite-suave">
          Ainda não tem conta?
          <Link href="/cadastrar" className="almaco-link almaco-focus ml-1">
            Criar conta
          </Link>
        </footer>
      </div>
    </div>
  );
}
