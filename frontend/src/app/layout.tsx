import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Literata } from "next/font/google";
import "./globals.css";

const atkinsonHyperlegible = Atkinson_Hyperlegible({
  variable: "--font-atkinson-hyperlegible",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Diário de Classe",
  description:
    "Aplicação web para professores registrarem o desempenho mensal de alunos de forma digital. Permite criar turmas, adicionar alunos e gerar relatórios em PDF por turma. Focada em simplicidade e usabilidade, substitui a caderneta física com uma solução prática e organizada.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${atkinsonHyperlegible.variable} ${literata.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-folha text-grafite font-sans">
        {children}
      </body>
    </html>
  );
}
