interface PasswordRulesProps {
  id?: string;
  password: string;
}

interface RuleItem {
  label: string;
  met: boolean;
}

function RuleIcon({ met }: { met: boolean }) {
  if (met) {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0 text-visto"
        aria-hidden="true"
      >
        <path d="M20 6L9 17l-5-5" />
      </svg>
    );
  }

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="shrink-0 text-contorno"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7" />
    </svg>
  );
}

export function PasswordRules({ id, password }: PasswordRulesProps) {
  // Indicadores visuais locais das regras de senha exibidas no protótipo.
  const rules: RuleItem[] = [
    {
      label: "8 a 30 caracteres",
      met: password.length >= 8 && password.length <= 30,
    },
    {
      label: "Pelo menos 1 letra maiúscula",
      met: /[A-Z]/.test(password),
    },
    {
      label: "Pelo menos 1 número",
      met: /\d/.test(password),
    },
  ];

  return (
    <ul id={id} className="mt-2 space-y-1">
      {rules.map((rule) => (
        <li
          key={rule.label}
          className={`flex items-center gap-1.5 text-[13px] ${
            rule.met ? "text-visto font-bold" : "text-grafite-suave"
          }`}
        >
          <RuleIcon met={rule.met} />
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
}
