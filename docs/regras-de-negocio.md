# ⚖️ Regras de Negócio e Autorização — Diário de Classe

Este documento detalha as regras de negócio, os fluxos operacionais e os mecanismos de autorização aplicados em todos os módulos do sistema **Diário de Classe**.

---

## 1. Princípio Fundamental de Autorização: Isolamento por Posse (Ownership)

O sistema foi concebido para que cada professor gerencie exclusivamente os seus próprios dados. Nenhum professor tem permissão para visualizar, alterar ou excluir dados pertencentes a outro professor.

A segurança em múltiplos níveis (*Defense in Depth*) combina:
1. **Middlewares de Rota (`ownership.middleware.ts`)** para requisições com IDs na rota (`PUT`, `DELETE`, `GET by ID`).
2. **Validações na Camada de Serviço (`*.services.ts`)** para criação e listagens filtradas.

```mermaid
flowchart TD
    REQ["Requisição HTTP com Bearer Token"] --> AUTH_M["authMiddleware (Decodifica req.user.id)"]
    AUTH_M --> OWN_M{"Ownership Middleware"}
    OWN_M -- "Recurso pertence a req.user.id" --> CTRL["Controller & Service"]
    OWN_M -- "Recurso de outro usuário" --> FORB["HTTP 403 Forbidden ('Acesso negado')"]
    OWN_M -- "Recurso não existe" --> NF["HTTP 404 Not Found"]
```

---

## 2. Regras por Módulo

### 2.1. Módulo de Autenticação (`Auth`)

1. **Unicidade de Cadastro**:
   - Cada professor deve possuir um e-mail único em todo o sistema. Tentativas de cadastro com e-mail já existente retornam `HTTP 409 Conflict`.
2. **Requisitos de Senha**:
   - A senha deve ter no mínimo 8 e no máximo 30 caracteres.
   - Deve conter obrigatoriamente pelo menos uma letra maiúscula (`/[A-Z]/`) e pelo menos um dígito numérico (`/\d/`).
   - A senha é criptografada com `bcryptjs` usando 10 rounds de salt antes de ser salva no banco.
3. **Ciclo de Vida dos Tokens**:
   - `accessToken`: Token de vida curta (15 minutos), assinado com `JWT_ACCESS_SECRET`, utilizado nas requisições da API.
   - `refreshToken`: Token de vida longa (7 dias), assinado com `JWT_REFRESH_SECRET`, persistido no documento do professor no MongoDB (`auth.refreshToken`).
4. **Renovação de Sessão (`Refresh`)**:
   - O endpoint `POST /api/auth/refresh` valida a integridade do token enviado e verifica se ele coincide com o valor persistido no banco de dados. Caso o usuário já tenha feito logout ou usado token revogado, retorna `HTTP 401 Unauthorized`.
5. **Encerramento de Sessão (`Logout`)**:
   - O `logoutService` anula o campo `refreshToken` no banco de dados (`auth.refreshToken = null`), invalidando qualquer tentativa posterior de renovação.
   - Requisições com token vazio são interceptadas na validação Zod ou na cláusula de guarda do serviço, sem sobrecarregar o banco com consultas inúteis.
6. **Verificação de Identidade (`Me`)**:
   - O endpoint `GET /api/auth/me` recupera os dados do professor com base no ID decodificado no token (`req.user.id`), viabilizando a reidratação do estado de sessão no frontend ao recarregar a página.

---

### 2.2. Módulo de Turmas (`Classes`)

1. **Criação de Turma**:
   - Nome deve conter entre 2 e 20 caracteres.
   - Ano deve ser maior ou igual a 2000.
   - **Unicidade Contextual**: Um professor não pode cadastrar duas turmas com o mesmo nome no mesmo ano. No entanto, professores diferentes podem ter turmas com o mesmo nome e ano.
2. **Listagem e Filtros**:
   - A busca é restrita às turmas cujo `userId` coincide com o usuário logado (`Class.find({ userId, ... })`).
   - Suporta busca textual parcial insensível a maiúsculas/minúsculas no nome da turma (`$options: "i"`).
   - Suporta ordenação dinâmica por `name`, `year` ou `createdAt` em ordem ascendente (`asc`) ou descendente (`desc`).
3. **Atualização de Turma**:
   - Permite alterar o nome ou ano da turma.
   - Verifica se a alteração causaria conflito com outra turma pré-existente do mesmo professor (`$ne: id`), retornando `HTTP 409 Conflict` se houver duplicidade.
4. **Exclusão e Cascata**:
   - Ao deletar uma turma, o serviço remove automaticamente todos os estudantes vinculados a ela e todos os pareceres de desempenho vinculados a esses estudantes.

---

### 2.3. Módulo de Estudantes (`Students`)

1. **Vínculo com Turma**:
   - No cadastro (`POST /api/students`), o serviço valida obrigatoriamente se a turma informada (`classId`) existe e se pertence ao professor autenticado (`classExists.userId.toString() === userId`). Caso contrário, nega com `HTTP 403 Forbidden`.
2. **Consistência de Dados do Aluno**:
   - Nome deve ter no mínimo 2 caracteres.
   - Data de nascimento (`birthDate`) deve ser menor ou igual à data atual (impede datas no futuro via validador no model do Mongoose).
   - Gênero restrito aos valores `'male'` ou `'female'`.
   - Campo de deficiência/laudo (`disability`) é opcional e padronizado como `null` quando ausente.
3. **Unicidade de Nome por Turma**:
   - Não é permitido cadastrar dois alunos com o mesmo nome na mesma turma (índice único composto `{ name: 1, classId: 1 }`).
4. **Consultas e Filtros**:
   - A listagem por turma valida ownership da turma antes de consultar os alunos.
   - Permite filtrar por:
     - `search`: busca textual parcial por nome.
     - `gender`: sexo do aluno (`male` ou `female`).
     - `hasDisability`: booleano que filtra apenas alunos com deficiência cadastrada ou sem deficiência.
     - `disability`: busca textual no tipo de deficiência (ex: `autismo`).
5. **Exclusão em Cascata**:
   - A remoção de um aluno via `DELETE /api/students/:id` deleta em cascata todos os pareceres de desempenho vinculados ao seu identificador (`Performance.deleteMany({ studentId: id })`).

---

### 2.4. Módulo de Desempenho Escolar (`Performances`)

1. **Validação de Posse e Coerência Pedagógica no Cadastro**:
   - O professor deve ser dono da turma informada (`classExists.userId.toString() === userId` -> `HTTP 403`).
   - O aluno informado deve realmente estar matriculado na turma (`student.classId.toString() === classId` -> `HTTP 400`). Isso impede vincular acidentalmente um aluno a uma turma diferente da sua.
2. **Unicidade Mensal por Aluno**:
   - Cada aluno pode ter apenas **um** registro de desempenho por mês e por ano letivo.
   - Tentativas de cadastrar um segundo parecer para o mesmo aluno no mesmo mês/ano resultam em `HTTP 409 Conflict`.
3. **Restrições de Conteúdo**:
   - O campo `month` deve ser um inteiro entre 1 e 12.
   - O campo `year` deve ser >= 2000.
   - A descrição pedagógica (`description`) deve conter no mínimo 5 caracteres úteis.
4. **Consulta e Histórico**:
   - Listagem paginada por aluno protegida pelo middleware que verifica se o aluno pertence a uma turma do professor.
   - Permite buscar diretamente a avaliação de um mês e ano específicos através do endpoint `/api/performances/student/:studentId/month`.
