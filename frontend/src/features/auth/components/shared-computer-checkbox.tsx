"use client";

interface SharedComputerCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function SharedComputerCheckbox({
  id,
  checked,
  onChange,
}: SharedComputerCheckboxProps) {
  return (
    <div className="rounded-[6px] border border-borda-folha bg-folha p-3">
      <label
        htmlFor={id}
        className="flex items-start gap-2.5 cursor-pointer select-none"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="almaco-checkbox almaco-focus mt-0.5 shrink-0"
        />
        <span className="text-[14px] leading-snug">
          <span className="font-bold text-grafite block">
            Computador compartilhado
          </span>
          <span className="text-[12px] text-grafite-suave block mt-0.5">
            {checked
              ? "A sessão será encerrada automaticamente ao fechar esta janela."
              : "Mantém a sessão neste aparelho por até 7 dias. Evite em computadores públicos."}
          </span>
        </span>
      </label>
    </div>
  );
}
