"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRegister } from "../hooks";
import { AuthAlert } from "./auth-alert";
import { PasswordField } from "./password-field";
import { PasswordRules } from "./password-rules";
import { SharedComputerCheckbox } from "./shared-computer-checkbox";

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

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sharedComputer, setSharedComputer] = useState(false);

  const {
    submit,
    clearFieldError,
    step,
    isSubmitting,
    isColdStart,
    isRateLimited,
    fieldErrors,
    banner,
  } = useRegister();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit({
      name,
      email,
      password,
      confirmPassword,
      sharedComputer,
    });
  }

  const isSuccess = step === "success";
  const isPartialSuccess = step === "account-created-login-failed";
  const buttonDisabled =
    isSubmitting || isSuccess || isPartialSuccess || isRateLimited;

  let buttonContent: React.ReactNode = "Criar conta";
  if (isSubmitting) {
    buttonContent = (
      <>
        <ButtonSpinner />
        <span>
          {isColdStart
            ? "Conectando..."
            : step === "logging-in"
              ? "Entrando no diário..."
              : "Criando conta..."}
        </span>
      </>
    );
  } else if (isSuccess) {
    buttonContent = (
      <>
        <ButtonSpinner />
        <span>Entrando no diário...</span>
      </>
    );
  } else if (isPartialSuccess) {
    buttonContent = "Conta já criada";
  }

  return (
    <div className="w-full max-w-[420px]">
      <div className="sm:bg-papel sm:border sm:border-borda-folha sm:rounded-[6px] sm:p-8">
        <header className="mb-5">
          <h1 className="text-[25px] sm:text-[28px] font-bold tracking-tight text-grafite leading-tight">
            Criar conta
          </h1>
          <p className="text-[14px] text-grafite-suave mt-1.5">
            Cadastro de professor. Ao concluir, você já entra direto no diário.
          </p>
        </header>

        {banner ? (
          <AuthAlert variant={banner.variant} title={banner.title}>
            {banner.isDuplicateEmail ? (
              <p>
                <Link href="/entrar" className="almaco-link almaco-focus">
                  Entrar na sua conta
                </Link>{" "}
                ou use outro e-mail.
              </p>
            ) : banner.showLoginLink ? (
              <p>
                {banner.description ? `${banner.description} ` : null}
                <Link href="/entrar" className="almaco-link almaco-focus">
                  Ir para Entrar
                </Link>
              </p>
            ) : banner.description ? (
              <p>{banner.description}</p>
            ) : null}
          </AuthAlert>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="block text-[14px] font-bold text-grafite mb-1.5"
            >
              Nome completo
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Ex.: Marina Alves"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearFieldError("name");
              }}
              aria-invalid={fieldErrors.name ? "true" : undefined}
              aria-describedby={
                fieldErrors.name ? "register-name-error" : undefined
              }
              className="almaco-input"
            />
            {fieldErrors.name ? (
              <p
                id="register-name-error"
                className="text-[13px] text-margem font-bold mt-1.5"
              >
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-[14px] font-bold text-grafite mb-1.5"
            >
              E-mail
            </label>
            <input
              id="register-email"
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
              aria-describedby={
                fieldErrors.email ? "register-email-error" : undefined
              }
              className="almaco-input"
            />
            {fieldErrors.email ? (
              <p
                id="register-email-error"
                className="text-[13px] text-margem font-bold mt-1.5"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <PasswordField
              id="register-password"
              name="password"
              label="Senha"
              autoComplete="new-password"
              placeholder="Crie uma senha forte"
              value={password}
              onChange={(value) => {
                setPassword(value);
                clearFieldError("password");
              }}
              error={fieldErrors.password}
              describedBy="register-password-rules"
            />
            <PasswordRules id="register-password-rules" password={password} />
          </div>

          <PasswordField
            id="register-confirm-password"
            name="confirmPassword"
            label="Confirmar senha"
            autoComplete="new-password"
            placeholder="Repita a senha"
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              clearFieldError("confirmPassword");
            }}
            error={fieldErrors.confirmPassword}
            showLabel="Mostrar confirmação de senha"
            hideLabel="Ocultar confirmação de senha"
          />

          <SharedComputerCheckbox
            id="shared-register"
            checked={sharedComputer}
            onChange={setSharedComputer}
          />

          <button
            type="submit"
            disabled={buttonDisabled}
            className="almaco-btn-primary almaco-focus w-full flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {buttonContent}
          </button>
        </form>

        <footer className="mt-6 pt-5 border-t border-pauta text-[14px] text-grafite-suave">
          Já tem uma conta?
          <Link href="/entrar" className="almaco-link almaco-focus ml-1">
            Entrar
          </Link>
        </footer>
      </div>
    </div>
  );
}
