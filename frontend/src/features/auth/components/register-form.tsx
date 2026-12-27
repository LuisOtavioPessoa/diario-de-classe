"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PasswordField } from "./password-field";
import { PasswordRules } from "./password-rules";
import { SharedComputerCheckbox } from "./shared-computer-checkbox";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sharedComputer, setSharedComputer] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Etapa exclusivamente visual: sem envio real nem integração com API.
    event.preventDefault();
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
              onChange={(event) => setName(event.target.value)}
              className="almaco-input"
            />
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
              onChange={(event) => setEmail(event.target.value)}
              className="almaco-input"
            />
          </div>

          <div>
            <PasswordField
              id="register-password"
              name="password"
              label="Senha"
              autoComplete="new-password"
              placeholder="Crie uma senha forte"
              value={password}
              onChange={setPassword}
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
            onChange={setConfirmPassword}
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
            className="almaco-btn-primary almaco-focus w-full flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            Criar conta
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
