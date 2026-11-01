# 📘 Diário de Classe

Aplicação para gestão escolar e acompanhamento pedagógico, desenvolvida para permitir que professores gerenciem turmas, alunos e registrem pareceres mensais de desenvolvimento de forma prática, estruturada e segura.

O projeto é estruturado como um **Monorepo**, contendo uma **API RESTful completa e testada no Backend** e uma aplicação **Frontend em estágio inicial de scaffolding** (Next.js).

---

## 📑 Sumário

- [Visão Geral e Objetivo](#-visão-geral-e-objetivo)
- [Estado Atual do Projeto](#-estado-atual-do-projeto)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Estrutura do Repositório](#-estrutura-do-repositório)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação e Configuração](#-instalação-e-configuração)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Como Executar a Aplicação](#-como-executar-a-aplicação)
- [Como Executar os Testes](#-como-executar-os-testes)
- [Documentação da API (Swagger)](#-documentação-da-api-swagger)
- [Documentação Complementar](#-documentação-complementar)
- [Licença e Autor](#-licença-e-autor)

---

## 🎯 Visão Geral e Objetivo

O **Diário de Classe** substitui anotações em papel e cadernetas físicas por uma plataforma digital centralizada. O sistema organiza dados por professor, turma, aluno e período letivo, permitindo registrar e acompanhar a evolução pedagógica de cada estudante mês a mês com controle estrito de acesso e integridade de dados.

---

## 📊 Estado Atual do Projeto

- **Backend (API REST):** 🟢 **100% Concluído e Validado.**
  - CRUDs completos para Autenticação, Turmas, Alunos e Desempenhos.
  - Segurança integrada (CORS, Rate Limiting, Sanitização NoSQL, validação de ObjectId e Zod).
  - Regras de autorização por posse (*Ownership*) ativas.
  - Integridade referencial com deleção em cascata (Turma → Alunos → Desempenhos).
  - 162 testes automatizados com 100% de aprovação.
- **Frontend (Interface Web):** 🟡 **Estrutura Base (Scaffolding).**
  - Projeto criado com Next.js 16 (App Router), React 19 e TailwindCSS 4.
  - Estrutura de diretórios organizada (`src/components`, `src/services`, `src/styles`, `src/types`).
  - Telas e componentes visuais prontos para serem desenvolvidos consumindo a API.

---

## ✨ Funcionalidades

### 🟢 Implementadas no Backend

- **Autenticação e Sessão de Professores**:
  - Registro de novos professores com senha criptografada (`bcryptjs`).
  - Login com emissão de pares de tokens JWT (`accessToken` de 15m e `refreshToken` de 7d).
  - Renovação de sessão (`POST /api/auth/refresh`).
  - Encerramento de sessão e revogação de token no banco (`POST /api/auth/logout`).
  - Consulta aos dados do professor logado (`GET /api/auth/me`).
- **Gestão de Turmas (`Classes`)**:
  - Cadastro de turmas por ano letivo (`POST /api/classes`).
  - Listagem com paginação, busca por nome, filtro por ano e ordenação dinâmica (`GET /api/classes`).
  - Edição de turma com validação de duplicidade (`PUT /api/classes/:id`).
  - Exclusão com **deleção em cascata** de alunos e desempenhos vinculados (`DELETE /api/classes/:id`).
- **Gestão de Alunos (`Students`)**:
  - Cadastro de aluno vinculado a uma turma do professor (`POST /api/students`).
  - Listagem com paginação, busca por nome, filtros de deficiência e gênero, e ordenação (`GET /api/students/class/:classId`).
  - Consulta detalhada por ID (`GET /api/students/:id`).
  - Atualização cadastral (`PUT /api/students/:id`).
  - Exclusão com **deleção em cascata** dos pareceres de desempenho vinculados (`DELETE /api/students/:id`).
- **Pareceres de Desempenho Mensal (`Performances`)**:
  - Registro de avaliação mensal com validação de pertencimento do aluno à turma e restrição de um parecer por mês/ano (`POST /api/performances`).
  - Histórico de avaliações do aluno com paginação, filtros e ordenação (`GET /api/performances/student/:studentId`).
  - Consulta específica por mês e ano (`GET /api/performances/student/:studentId/month`).
  - Atualização da descrição pedagógica (`PUT /api/performances/:id`).
  - Exclusão de registro de desempenho (`DELETE /api/performances/:id`).

### 🔜 Planejadas para o Frontend e Futuras Versões

- [ ] Interface visual do professor no Next.js (Login, Dashboard, Listagens e Formulários).
- [ ] Geração e exportação de relatórios em PDF por turma/aluno.
- [ ] Dashboard com métricas e gráficos de evolução pedagógica.
- [ ] Apoio de Inteligência Artificial para auxílio na redação de pareceres descritivos.

---

## ⚙️ Tecnologias Utilizadas

### Backend
- **Ambiente:** Node.js (v20+) & TypeScript
- **Framework Web:** Express 4.22.1
- **Banco de Dados & ODM:** MongoDB & Mongoose 9.6.1
- **Autenticação:** JSON Web Token (jsonwebtoken 9.0.3) & bcryptjs 3.0.3
- **Validação de Dados:** Zod 4.4.3
- **Segurança:** CORS 2.8.6, express-rate-limit 8.7.0, express-mongo-sanitize 2.2.0
- **Documentação:** Swagger UI Express 5.0.1 & swagger-jsdoc 6.3.0
- **Testes Automatizados:** Vitest 4.1.9 & Supertest 7.2.2

### Frontend (Em Scaffolding)
- **Framework:** Next.js 16.2.4 (App Router)
- **Biblioteca de UI:** React 19.2.4 & React DOM 19.2.4
- **Estilização:** TailwindCSS 4 (@tailwindcss/postcss)
- **Linguagem:** TypeScript 5

---

## 📁 Estrutura do Repositório

```text
diario-de-classe/
├── backend/
│   ├── src/
│   │   ├── config/             # Configurações (env.ts, auth.ts)
│   │   ├── docs/               # Definições OpenAPI / Swagger (swagger.ts)
│   │   ├── middlewares/        # Middlewares (auth, ownership, zod, sanitização, rate-limit, logs)
│   │   ├── modules/            # Módulos da aplicação (auth, classes, students, performances)
│   │   │   ├── auth/           # Model, Service, Controller e Routes de Auth
│   │   │   ├── classes/        # Model, Service, Controller e Routes de Turmas
│   │   │   ├── students/       # Model, Service, Controller e Routes de Alunos
│   │   │   └── performances/   # Model, Service, Controller e Routes de Desempenho
│   │   ├── routes/             # Agrupador central de rotas (/api)
│   │   ├── schemas/            # Schemas Zod de validação de requisições
│   │   ├── tests/              # 162 testes unitários e de controllers
│   │   ├── types/              # Tipagens TypeScript compartilhadas
│   │   ├── app.ts              # Configuração da aplicação Express
│   │   └── server.ts           # Inicialização e conexão com o banco
│   ├── .env.example            # Modelo de variáveis de ambiente
│   ├── package.json            # Dependências e scripts do backend
│   └── tsconfig.json           # Configurações do TypeScript do backend
├── frontend/
│   ├── src/
│   │   ├── app/                # Rotas e páginas do Next.js (layout.tsx, page.tsx, globals.css)
│   │   ├── components/         # Componentes React reutilizáveis (planejado)
│   │   ├── services/           # Serviços de integração HTTP (planejado)
│   │   ├── styles/             # Estilos auxiliares
│   │   └── types/              # Tipagens do frontend
│   ├── package.json            # Dependências do frontend (Next.js 16, React 19, Tailwind 4)
│   └── tsconfig.json           # Configurações do TypeScript do frontend
├── docs/                       # Documentação técnica detalhada
│   ├── api.md                  # Especificação completa de todos os endpoints
│   ├── arquitetura.md          # Arquitetura, fluxo de dados e separação em camadas
│   ├── banco-de-dados.md       # Diagrama ERD, coleções, índices e relacionamentos
│   ├── regras-de-negocio.md    # Regras de autorização por posse, integridade e cascata
│   ├── seguranca.md            # Camadas de proteção, JWT, NoSQL sanitization e Rate Limit
│   └── testes.md               # Guia da suíte de 162 testes automatizados
├── package.json                # Scripts globais e orquestração de testes (Vitest)
└── vitest.config.ts            # Configuração global de testes
```

---

## 📋 Pré-requisitos

- **Node.js**: versão 20.x ou superior recomendada
- **npm**: versão 10.x ou superior
- **MongoDB**: Instância local rodando (porta 27017) ou cluster ativo no [MongoDB Atlas](https://cloud.mongodb.com/)

---

## 🚀 Instalação e Configuração

### 1. Clonar o repositório
```bash
git clone https://github.com/seu-usuario/diario-de-classe.git
cd diario-de-classe
```

### 2. Instalar dependências da raiz (Testes)
```bash
npm install
```

### 3. Instalar dependências do Backend
```bash
cd backend
npm install
cd ..
```

### 4. Instalar dependências do Frontend
```bash
cd frontend
npm install
cd ..
```

---

## 🔐 Variáveis de Ambiente

Crie o arquivo `.env` dentro da pasta `backend/` com base no arquivo de exemplo [`backend/.env.example`](backend/.env.example):

```bash
cp backend/.env.example backend/.env
```

Campos necessários no `backend/.env`:

| Variável | Obrigatória | Padrão | Descrição |
| :--- | :---: | :---: | :--- |
| `PORT` | Sim | `3000` | Porta onde a API Express será executada |
| `MONGO_URI` | Sim | — | URI de conexão com o MongoDB (ex: `mongodb://localhost:27017/diario-de-classe`) |
| `JWT_ACCESS_SECRET` | Sim | — | Chave secreta para assinatura dos tokens JWT de acesso (15m) |
| `JWT_REFRESH_SECRET` | Sim | — | Chave secreta para assinatura dos tokens JWT de renovação (7d) |
| `FRONTEND_URL` | Não | `http://localhost:3000` | Origem autorizada no CORS para requisições do frontend |
| `SERVER_URL` | Não | — | URL pública do servidor para exibição no Swagger em produção |

---

## 💻 Como Executar a Aplicação

### Executando o Backend (API)
A partir da pasta `backend/`:
```bash
cd backend
npm run dev
```
O console exibirá:
```text
MongoDB conectado com sucesso
Servidor rodando na porta 3000
Documentação da API: http://localhost:3000/school-docs/
```

### Executando o Frontend (Next.js)
A partir da pasta `frontend/`:
```bash
cd frontend
npm run dev
```
A interface de desenvolvimento estará disponível em: `http://localhost:3000` (ou `http://localhost:3001` se a porta 3000 estiver ocupada pelo backend).

---

## 🧪 Como Executar os Testes

A suíte de testes unitários e de integração de controllers utiliza o **Vitest**. Execute os comandos a partir da raiz do projeto (`c:\diario-de-classe`):

```bash
# Execução padrão de todos os 162 testes
npm run test

# Execução contínua durante o desenvolvimento (Watch Mode)
npm run test:watch

# Relatório detalhado de cobertura de código
npm run test:coverage
```

Resultado esperado:
```text
Test Files  8 passed (8)
     Tests  162 passed (162)
```

---

## 📖 Documentação da API (Swagger)

A API possui documentação interativa completa via Swagger UI. Com o backend em execução, acesse pelo navegador:

👉 **[http://localhost:3000/school-docs](http://localhost:3000/school-docs)**

Na interface do Swagger é possível:
1. Consultar todos os 14 endpoints disponíveis e seus esquemas de entrada e saída.
2. Efetuar requisições interativas diretamente pela interface (*Try it out*).
3. Utilizar o botão **Authorize** (topo superior direito) colando o token obtido no login para testar rotas protegidas.

---

## 📚 Documentação Complementar

Para aprofundar nos detalhes técnicos da arquitetura e implementação, consulte os documentos na pasta `docs/`:

- [🏛️ Arquitetura do Sistema](docs/arquitetura.md): Estrutura em camadas, fluxo de dados e diagramas.
- [📡 Especificação da API REST](docs/api.md): Catálogo detalhado de endpoints, parâmetros e códigos HTTP.
- [🗄️ Modelagem e Banco de Dados](docs/banco-de-dados.md): Diagrama ERD, esquemas Mongoose, índices únicos e deleção em cascata.
- [⚖️ Regras de Negócio e Autorização](docs/regras-de-negocio.md): Princípio de Ownership, validações e integridade.
- [🛡️ Segurança e Proteção de Dados](docs/seguranca.md): Defesa em profundidade, JWT, CORS, Rate Limit e sanitização NoSQL.
- [🧪 Guia de Testes Automatizados](docs/testes.md): Estrutura das 8 suítes de testes, mocks e estratégias de cobertura.

---

## 📄 Licença

Este projeto está licenciado sob os termos da licença [MIT](LICENSE).

---

## 🙋‍♂️ Autor

Desenvolvido por **Luís Otávio**.
