"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useLogin } from "../hooks";
import { AuthAlert } from "./auth-alert";
import { PasswordField } from "./password-field";
import { SharedComputerCheckbox } from "./shared-computer-checkbox";

interface LoginFormProps {
  showSessionExpiredAlert?: boolean;
}

function ButtonSpinner() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className="spinner-almaco shrink-0"
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  );
}

export function LoginForm({ showSessionExpiredAlert = false }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sharedComputer, setSharedComputer] = useState(false);

  const {
    submit,
    clearFieldError,
    isSubmitting,
    isColdStart,
    isRateLimited,
    fieldErrors,
    banner,
  } = useLogin(showSessionExpiredAlert);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit({ email, password, sharedComputer });
  }

  const buttonDisabled = isSubmitting || isRateLimited;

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

        {banner ? (
          <AuthAlert variant={banner.variant} title={banner.title}>
            {banner.description ? <p>{banner.description}</p> : null}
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
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError("email");
              }}
              aria-invalid={fieldErrors.email ? "true" : undefined}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              className="almaco-input"
            />
            {fieldErrors.email ? (
              <p
                id="login-email-error"
                className="text-[13px] text-margem font-bold mt-1.5"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <PasswordField
            id="login-password"
            name="password"
            label="Senha"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            value={password}
            onChange={(value) => {
              setPassword(value);
              clearFieldError("password");
            }}
            error={fieldErrors.password}
          />

          <SharedComputerCheckbox
            id="shared-login"
            checked={sharedComputer}
            onChange={setSharedComputer}
          />

          <button
            type="submit"
            disabled={buttonDisabled}
            className="almaco-btn-primary almaco-focus w-full flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isSubmitting ? (
              <>
                <ButtonSpinner />
                <span>{isColdStart ? "Conectando..." : "Entrando..."}</span>
              </>
            ) : (
              "Entrar"
            )}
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
