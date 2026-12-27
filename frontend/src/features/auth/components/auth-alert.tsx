import type { ReactNode } from "react";

export type AuthAlertVariant = "sessao" | "erro" | "info" | "sucesso";

interface AuthAlertProps {
  variant: AuthAlertVariant;
  title: string;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<AuthAlertVariant, string> = {
  sessao: "banner-sessao",
  erro: "banner-erro",
  info: "banner-info",
  sucesso: "banner-sucesso",
};

function AlertIcon({ variant }: { variant: AuthAlertVariant }) {
  if (variant === "sessao") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0 mt-0.5 text-grafite"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    );
  }

  if (variant === "erro") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0 mt-0.5 text-margem"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    );
  }

  if (variant === "info") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="spinner-almaco shrink-0 mt-0.5 text-esferografica"
        aria-hidden="true"
      >
        <path d="M12 2a10 10 0 0 1 10 10" />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 mt-0.5 text-visto"
      aria-hidden="true"
    >
      <path className="check-draw" d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export function AuthAlert({ variant, title, children }: AuthAlertProps) {
  const isError = variant === "erro";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? undefined : "polite"}
      className={`${VARIANT_CLASSES[variant]} rounded-[6px] p-3 mb-5 flex items-start gap-2.5 text-[14px] leading-snug`}
    >
      <AlertIcon variant={variant} />
      <div>
        <p className={`font-bold ${variant === "sucesso" ? "text-visto" : ""}`}>
          {title}
        </p>
        {children ? <div className="mt-0.5 text-grafite">{children}</div> : null}
      </div>
    </div>
  );
}
