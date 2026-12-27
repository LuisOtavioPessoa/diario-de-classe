import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="min-h-screen w-full bg-folha text-grafite grid grid-cols-1 lg:grid-cols-[minmax(360px,46%)_1fr]">
      {/* Painel lateral Almaço — desktop */}
      <aside className="hidden lg:flex folha-pautada border-r border-borda-folha flex-col justify-between px-12 xl:px-14 py-10 min-h-screen">
        <div className="pl-3">
          <p className="text-[22px] font-bold tracking-tight text-esferografica leading-tight">
            Diário de Classe
          </p>
          <p className="text-[13px] text-grafite-suave mt-1">
            Caderneta digital da educação infantil
          </p>
        </div>

        <div className="pl-3 my-8">
          <p className="font-parecer text-[22px] leading-[1.6] text-grafite max-w-[34ch]">
            Organize suas turmas por ano letivo e registre o parecer mensal de
            cada aluno com a clareza de uma folha pautada.
          </p>

          <ul className="mt-8 space-y-3 text-[14px] text-grafite">
            <li className="flex items-start gap-2.5">
              <span
                className="w-2 h-2 rounded-full bg-tinta-azul mt-1.5 shrink-0"
                aria-hidden="true"
              />
              <span>Turmas e alunos separados por ano letivo</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                className="w-2 h-2 rounded-full bg-tinta-pinheiro mt-1.5 shrink-0"
                aria-hidden="true"
              />
              <span>Acompanhamento dos 12 meses na ficha do aluno</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                className="w-2 h-2 rounded-full bg-tinta-vinho mt-1.5 shrink-0"
                aria-hidden="true"
              />
              <span>Relatórios em PDF gerados no próprio navegador</span>
            </li>
          </ul>
        </div>

        <div className="pl-3 pt-4 border-t border-pauta">
          <p className="text-[12px] text-grafite-suave leading-relaxed">
            Isolamento por professor: cada docente acessa apenas suas próprias
            turmas, alunos e pareceres.
          </p>
        </div>
      </aside>

      {/* Cabeçalho compacto — celular e tablet */}
      <header className="lg:hidden bg-papel border-b border-borda-folha px-5 py-4 flex items-center justify-between">
        <span className="text-[20px] font-bold tracking-tight text-esferografica leading-tight">
          Diário de Classe
        </span>
        <span className="text-[12px] font-bold text-grafite-suave px-2 py-0.5 rounded-[4px] border border-pauta bg-folha">
          Educação infantil
        </span>
      </header>

      {/* Área do formulário */}
      <main className="flex items-center justify-center px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
        {children}
      </main>
    </div>
  );
}
