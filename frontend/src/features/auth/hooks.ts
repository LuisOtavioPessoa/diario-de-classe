"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ApiError,
  formatRetryAfter,
  isDuplicateEmailError,
} from "@/lib/errors";
import type { AuthAlertVariant } from "./components/auth-alert";
import {
  loginWithSession,
  logoutSession,
  registerAccount,
} from "./api";
import {
  getZodFieldErrors,
  loginFormSchema,
  registerFormSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "./schemas";

export interface AuthBannerState {
  variant: AuthAlertVariant;
  title: string;
  description?: string;
  showLoginLink?: boolean;
  isDuplicateEmail?: boolean;
  isRateLimit?: boolean;
  hasCountdown?: boolean;
}

function useRetryCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => {
      setSecondsLeft((current) => (current > 1 ? current - 1 : 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const startCountdown = useCallback((seconds?: number) => {
    if (seconds && seconds > 0) {
      setSecondsLeft(Math.ceil(seconds));
    } else {
      setSecondsLeft(0);
    }
  }, []);

  const resetCountdown = useCallback(() => {
    setSecondsLeft(0);
  }, []);

  return { secondsLeft, startCountdown, resetCountdown };
}

export function useLogin(initialSessionExpired = false) {
  const router = useRouter();
  const submittingRef = useRef(false);
  const { secondsLeft, startCountdown, resetCountdown } = useRetryCountdown();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isColdStart, setIsColdStart] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<AuthBannerState | null>(
    initialSessionExpired
      ? {
          variant: "sessao",
          title: "Sua sessão expirou ou foi aberta em outro aparelho.",
          description:
            "Entre novamente para continuar. Se havia um parecer em andamento nesta janela, o rascunho foi preservado.",
        }
      : null
  );

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const submit = useCallback(
    async (values: LoginFormValues) => {
      if (submittingRef.current || secondsLeft > 0) return;

      setFieldErrors({});
      setBanner(null);

      const parsed = loginFormSchema.safeParse(values);
      if (!parsed.success) {
        setFieldErrors(getZodFieldErrors(parsed.error.issues));
        return;
      }

      submittingRef.current = true;
      setIsSubmitting(true);
      setIsColdStart(false);

      try {
        await loginWithSession(parsed.data, {
          onSlowRequest: () => setIsColdStart(true),
        });

        resetCountdown();
        router.replace("/turmas");
      } catch (error) {
        if (error instanceof ApiError) {
          if (error.status === 400 && Object.keys(error.fieldErrors).length > 0) {
            setFieldErrors(error.fieldErrors);
          } else if (error.status === 401) {
            setBanner({
              variant: "erro",
              title: "E-mail ou senha incorretos.",
              description: "Confira os dados digitados e tente novamente.",
            });
          } else if (error.status === 429) {
            startCountdown(error.retryAfterSeconds);
            setBanner({
              variant: "erro",
              title: "Muitas ações em pouco tempo.",
              description: error.message,
              isRateLimit: true,
              hasCountdown: Boolean(error.retryAfterSeconds),
            });
          } else {
            setBanner({
              variant: "erro",
              title: error.isTimeoutError
                ? "Tempo de resposta esgotado."
                : "Não foi possível entrar.",
              description: error.message,
            });
          }
        } else {
          setBanner({
            variant: "erro",
            title: "Não foi possível entrar.",
            description: "Ocorreu um erro inesperado. Tente novamente.",
          });
        }
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
        setIsColdStart(false);
      }
    },
    [resetCountdown, router, secondsLeft, startCountdown]
  );

  const effectiveBanner: AuthBannerState | null = isColdStart
    ? {
        variant: "info",
        title: "Conectando ao servidor...",
        description: "Isso pode levar até 1 minuto no primeiro acesso.",
      }
    : banner?.isRateLimit && secondsLeft > 0
      ? {
          ...banner,
          description: `Aguarde ${formatRetryAfter(secondsLeft)} antes de tentar novamente.`,
        }
      : banner?.isRateLimit && banner.hasCountdown && secondsLeft === 0
        ? null
        : banner;

  return {
    submit,
    clearFieldError,
    isSubmitting,
    isColdStart,
    isRateLimited: secondsLeft > 0,
    retryAfterSecondsLeft: secondsLeft,
    fieldErrors,
    banner: effectiveBanner,
  };
}

export type RegisterStep =
  | "idle"
  | "registering"
  | "logging-in"
  | "success"
  | "account-created-login-failed";

export function useRegister() {
  const router = useRouter();
  const submittingRef = useRef(false);
  const { secondsLeft, startCountdown, resetCountdown } = useRetryCountdown();

  const [step, setStep] = useState<RegisterStep>("idle");
  const [isColdStart, setIsColdStart] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<AuthBannerState | null>(null);

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const submit = useCallback(
    async (values: RegisterFormValues) => {
      if (
        submittingRef.current ||
        secondsLeft > 0 ||
        step === "success"
      ) {
        return;
      }

      setFieldErrors({});
      setBanner(null);

      const parsed = registerFormSchema.safeParse(values);
      if (!parsed.success) {
        setFieldErrors(getZodFieldErrors(parsed.error.issues));
        return;
      }

      submittingRef.current = true;
      setIsColdStart(false);

      // Etapa 1: POST /api/auth/register (não retorna tokens no back-end).
      setStep("registering");

      try {
        await registerAccount(
          {
            name: parsed.data.name,
            email: parsed.data.email,
            password: parsed.data.password,
          },
          { onSlowRequest: () => setIsColdStart(true) }
        );
      } catch (error) {
        if (error instanceof ApiError) {
          if (error.status === 400 && Object.keys(error.fieldErrors).length > 0) {
            setFieldErrors(error.fieldErrors);
          } else if (isDuplicateEmailError(error)) {
            setBanner({
              variant: "erro",
              title: "Este e-mail já está cadastrado.",
              isDuplicateEmail: true,
            });
          } else if (error.status === 429) {
            startCountdown(error.retryAfterSeconds);
            setBanner({
              variant: "erro",
              title: "Muitas ações em pouco tempo.",
              description: error.message,
              isRateLimit: true,
              hasCountdown: Boolean(error.retryAfterSeconds),
            });
          } else {
            setBanner({
              variant: "erro",
              title: error.isTimeoutError
                ? "Tempo de resposta esgotado."
                : "Não foi possível criar sua conta.",
              description: error.message,
            });
          }
        } else {
          setBanner({
            variant: "erro",
            title: "Não foi possível criar sua conta.",
            description: "Ocorreu um erro inesperado. Tente novamente.",
          });
        }

        submittingRef.current = false;
        setStep("idle");
        setIsColdStart(false);
        return;
      }

      // Etapa 2: POST /api/session/login (BFF -> POST /api/auth/login) automático.
      setIsColdStart(false);
      setStep("logging-in");

      try {
        await loginWithSession(
          {
            email: parsed.data.email,
            password: parsed.data.password,
            sharedComputer: parsed.data.sharedComputer,
          },
          { onSlowRequest: () => setIsColdStart(true) }
        );

        resetCountdown();
        setIsColdStart(false);
        setStep("success");
        setBanner({
          variant: "sucesso",
          title: "Conta criada com sucesso",
          description: "Entrando automaticamente no seu diário de classe…",
        });

        router.replace("/turmas");
      } catch (error) {
        // Conta já criada com HTTP 201 — nunca informar que o cadastro falhou
        // nem redirecionar sem sessão autenticada.
        let reason =
          "Entre na sua conta para começar a organizar suas turmas.";

        if (error instanceof ApiError) {
          if (error.status === 429) {
            startCountdown(error.retryAfterSeconds);
          }
          reason = error.message;
        }

        setStep("account-created-login-failed");
        setBanner({
          variant: "sessao",
          title: "Conta criada, mas não foi possível entrar automaticamente.",
          description: reason,
          showLoginLink: true,
        });
      } finally {
        submittingRef.current = false;
        setIsColdStart(false);
      }
    },
    [resetCountdown, router, secondsLeft, startCountdown, step]
  );

  const isSubmitting = step === "registering" || step === "logging-in";

  const effectiveBanner: AuthBannerState | null = isColdStart
    ? {
        variant: "info",
        title: "Conectando ao servidor...",
        description: "Isso pode levar até 1 minuto no primeiro acesso.",
      }
    : banner?.isRateLimit && secondsLeft > 0
      ? {
          ...banner,
          description: `Aguarde ${formatRetryAfter(secondsLeft)} antes de tentar novamente.`,
        }
      : banner?.isRateLimit && banner.hasCountdown && secondsLeft === 0
        ? null
        : banner;

  return {
    submit,
    clearFieldError,
    step,
    isSubmitting,
    isColdStart,
    isRateLimited: secondsLeft > 0,
    retryAfterSecondsLeft: secondsLeft,
    fieldErrors,
    banner: effectiveBanner,
  };
}

export function useLogout() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logoutSession();
    } finally {
      setIsLoggingOut(false);
      router.replace("/entrar");
    }
  }, [router]);

  return { logout, isLoggingOut };
}
