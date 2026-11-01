# 🧪 Guia de Testes Automatizados — Diário de Classe

Este documento descreve a infraestrutura de testes, a cobertura real, as estratégias de mock e as instruções de execução da suíte de testes do projeto **Diário de Classe**.

---

## 1. Visão Geral da Suíte de Testes

A aplicação utiliza o **Vitest** (versão 4.1.9) como executor principal de testes, integrado com TypeScript e TypeScript Node.

- **Total de Suítes de Teste:** 8 arquivos
- **Total de Testes Automatizados:** 162 testes
- **Taxa de Aprovação:** 100% de sucesso (0 falhas)
- **Localização dos Testes:** [`backend/src/tests/`](file:///c:/diario-de-classe/backend/src/tests/)
- **Arquivo de Configuração:** [`vitest.config.ts`](file:///c:/diario-de-classe/vitest.config.ts)
- **Arquivo de Setup:** [`backend/src/tests/setup.ts`](file:///c:/diario-de-classe/backend/src/tests/setup.ts) (injeta variáveis de ambiente seguras para testes)

---

## 2. Estrutura e Cobertura dos Arquivos de Teste

A suíte divide-se em duas camadas: **Testes Unitários de Serviços (Regras de Negócio)** e **Testes Unitários de Controllers (Camada HTTP)**:

### 2.1. Testes de Serviços (`backend/src/tests/unit/`)

| Arquivo de Teste | Módulo | Quantidade de Testes | Cenários Cobertos |
| :--- | :--- | :---: | :--- |
| `auth.services.test.ts` | Auth | **21 testes** | Cadastro com e-mail duplicado, hash de senha, login bem-sucedido, credenciais inválidas, emissão de tokens, renovação com refresh token válido e inválido, logout com anulação de token, cláusula de guarda sem consulta ao banco, recuperação de perfil via `meService` (sucesso e 404). |
| `classes.services.test.ts` | Classes | **19 testes** | Criação com sucesso, bloqueio de turma duplicada no mesmo ano (409), listagem com paginação e filtros de ano/busca, ordenação dinâmica, atualização com validação de duplicidade, exclusão com **deleção em cascata** de alunos e desempenhos vinculados. |
| `students.services.test.ts` | Students | **29 testes** | Cadastro validando posse da turma (403), turma inexistente (404), listagem por turma com paginação e múltiplos filtros (deficiência, gênero, busca), busca individual por ID, atualização parcial, exclusão com **deleção em cascata** de desempenhos vinculados. |
| `performances.services.test.ts`| Performances | **37 testes** | Cadastro com validação de ownership da turma (403), aluno pertencente à turma informada (400), unicidade de mês/ano por aluno (409), listagem com filtros e paginação, busca por mês/ano específico, atualização de descrição, exclusão individual. |

### 2.2. Testes de Controllers (`backend/src/tests/controllers/`)

| Arquivo de Teste | Módulo | Quantidade de Testes | Cenários Cobertos |
| :--- | :--- | :---: | :--- |
| `auth.controllers.test.ts` | Auth | **14 testes** | Handlers de `register`, `login`, `refresh`, `logout` e `me`. Validação do formato padronizado de resposta (`{ message, data }`), repasse de erros do service e tratamento de exceções (500). |
| `classes.controllers.test.ts` | Classes | **12 testes** | Handlers de `create`, `list`, `updateClass` e `deleteClassById`. Validação de códigos HTTP (200, 201, 500) e estrutura de resposta padronizada com paginação. |
| `student.controllers.test.ts` | Students | **15 testes** | Handlers de `create`, `listByClass`, `listById`, `updateStudent` e `deleteStudentById`. Validação de status codes, envelopes de dados e tratamento de exceções. |
| `performances.controllers.test.ts` | Performances | **15 testes** | Handlers de `create`, `listByStudent`, `getPerformanceByMonth`, `updatePerformance` e `deletePerformanceById`. Validação do contrato HTTP e integridade de resposta. |

---

## 3. Mocks e Helpers

Para garantir testes rápidos, determinísticos e isolados sem dependência de instâncias reais de banco de dados, são utilizados mocks via Vitest (`vi.mock` e `vi.spyOn`):

- **`http.ts`** ([`backend/src/tests/helpers/http.ts`](file:///c:/diario-de-classe/backend/src/tests/helpers/http.ts)): Cria objetos simulados de `Request` e `Response` do Express com suporte a encadeamento de métodos (`res.status().json()`).
- **`setupAuthExists.ts`**, **`setupAuthMocks.ts`**: Simulam retornos do model `Auth` (consultas `findOne`, `findById`, métodos `save`).
- **`setupClassListMocks.ts`**, **`setupStudentListMocks.ts`**, **`setupPerformanceListMocks.ts`**: Simulam encadeamentos do Mongoose (`find().sort().skip().limit()`, `countDocuments()`).
- **`auth.ts`**, **`class.ts`** ([`backend/src/tests/mocks/`](file:///c:/diario-de-classe/backend/src/tests/mocks/)): Fábricas de dados falsos (*factories*) com IDs e instâncias válidas.

---

## 4. Como Executar os Testes

Execute os comandos a partir da raiz do projeto (`c:\diario-de-classe`):

### 4.1. Execução padrão (Single Run)
```bash
npm run test
```

### 4.2. Execução contínua (Watch Mode)
```bash
npm run test:watch
```

### 4.3. Relatório de Cobertura de Código
```bash
npm run test:coverage
```
*(Utiliza `@vitest/coverage-v8` para mapear linhas, funções, branches e statements cobertos).*
