# 📡 Especificação Completa da API REST — Diário de Classe

A API do **Diário de Classe** disponibiliza endpoints RESTful sob o prefixo `/api`. As requisições que exigem autenticação requerem o envio do token JWT no cabeçalho `Authorization: Bearer <accessToken>`.

A documentação interativa OpenAPI/Swagger está disponível em tempo de execução no caminho:
👉 `http://localhost:3000/school-docs` (ou na porta configurada via variável de ambiente).

---

## 1. Padrão de Resposta da API

Todas as respostas de sucesso seguem a estrutura padronizada:

```json
{
  "message": "Mensagem informativa da ação",
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 35,
    "totalPages": 4
  }
}
```

* Os campos `data` e `pagination` são opcionais e fornecidos conforme a natureza do endpoint (mutações, consultas unitárias ou listagens).

Em caso de erro de validação (HTTP 400):
```json
{
  "message": "Erro de validação",
  "errors": [
    {
      "code": "invalid_type",
      "expected": "string",
      "received": "undefined",
      "path": ["body", "name"],
      "message": "Required"
    }
  ]
}
```

Em outros erros controlados (HTTP 401, 403, 404, 409):
```json
{
  "message": "Descrição amigável do erro"
}
```

---

## 2. Sumário de Endpoints

| Módulo | Método | Rota | Autenticação | Descrição |
| :--- | :--- | :--- | :---: | :--- |
| **Auth** | `POST` | `/api/auth/register` | Pública | Cadastra um novo professor |
| **Auth** | `POST` | `/api/auth/login` | Pública | Autentica e retorna tokens de acesso e refresh |
| **Auth** | `POST` | `/api/auth/refresh` | Pública | Renova o access token a partir do refresh token |
| **Auth** | `POST` | `/api/auth/logout` | Pública | Invalida o refresh token armazenado no banco |
| **Auth** | `GET` | `/api/auth/me` | Bearer Token | Retorna os dados do usuário logado (id, nome, email) |
| **Classes** | `POST` | `/api/classes` | Bearer Token | Cria uma nova turma associada ao professor |
| **Classes** | `GET` | `/api/classes` | Bearer Token | Lista turmas do professor com busca, filtro por ano e ordenação |
| **Classes** | `PUT` | `/api/classes/:id` | Bearer Token | Atualiza o nome ou ano de uma turma (Ownership) |
| **Classes** | `DELETE` | `/api/classes/:id` | Bearer Token | Exclui a turma e remove alunos e desempenhos vinculados em cascata |
| **Students** | `POST` | `/api/students` | Bearer Token | Cadastra um estudante em uma turma |
| **Students** | `GET` | `/api/students/class/:classId` | Bearer Token | Lista estudantes da turma com filtros, busca e paginação |
| **Students** | `GET` | `/api/students/:id` | Bearer Token | Obtém dados detalhados de um aluno por ID |
| **Students** | `PUT` | `/api/students/:id` | Bearer Token | Atualiza dados cadastrais de um estudante |
| **Students** | `DELETE` | `/api/students/:id` | Bearer Token | Exclui estudante e remove desempenhos vinculados em cascata |
| **Performances** | `POST` | `/api/performances` | Bearer Token | Registra avaliação de desempenho mensal para um aluno |
| **Performances** | `GET` | `/api/performances/student/:studentId` | Bearer Token | Lista desempenhos do aluno com paginação e filtros |
| **Performances** | `GET` | `/api/performances/student/:studentId/month` | Bearer Token | Obtém o desempenho de um aluno em um mês/ano específico |
| **Performances** | `PUT` | `/api/performances/:id` | Bearer Token | Atualiza a descrição de um desempenho existente |
| **Performances** | `DELETE` | `/api/performances/:id` | Bearer Token | Remove um registro de desempenho |

---

## 3. Detalhamento por Endpoint

### 3.1. Módulo: Autenticação (`/api/auth`)

#### `POST /api/auth/register`
* **Descrição**: Cadastra um novo professor na plataforma.
* **Corpo da Requisição**:
  ```json
  {
    "name": "Professora Joana",
    "email": "joana@escola.com",
    "password": "SenhaSegura1"
  }
  ```
* **Regras de Validação (Zod)**:
  - `name`: string, min 3 caracteres.
  - `email`: formato de e-mail válido.
  - `password`: min 8 e max 30 caracteres, pelo menos uma letra maiúscula e um número.
* **Respostas**:
  - `201 Created`: `{ "message": "Auth criado com sucesso", "data": { "id": "...", "name": "...", "email": "..." } }`
  - `400 Bad Request`: Erro de validação de campos.
  - `409 Conflict`: E-mail já cadastrado.

#### `POST /api/auth/login`
* **Descrição**: Valida credenciais e gera par de tokens JWT.
* **Corpo da Requisição**:
  ```json
  {
    "email": "joana@escola.com",
    "password": "SenhaSegura1"
  }
  ```
* **Respostas**:
  - `200 OK`:
    ```json
    {
      "message": "Login realizado com sucesso",
      "data": {
        "accessToken": "eyJhbGciOi...",
        "refreshToken": "eyJhbGciOi...",
        "user": {
          "id": "6724fa...",
          "name": "Professora Joana",
          "email": "joana@escola.com"
        }
      }
    }
    ```
  - `401 Unauthorized`: E-mail ou senha inválidos.

#### `POST /api/auth/refresh`
* **Descrição**: Emite um novo token de acesso de curta duração (15m).
* **Corpo da Requisição**:
  ```json
  {
    "refreshToken": "eyJhbGciOi..."
  }
  ```
* **Respostas**:
  - `200 OK`:
    ```json
    {
      "message": "Token renovado com sucesso",
      "data": {
        "accessToken": "eyJhbGciOi..."
      }
    }
    ```
  - `401 Unauthorized`: Token de atualização inválido, expirado ou divergente do banco.

#### `POST /api/auth/logout`
* **Descrição**: Revoga a sessão, removendo o refresh token do banco de dados.
* **Corpo da Requisição**:
  ```json
  {
    "refreshToken": "eyJhbGciOi..."
  }
  ```
* **Respostas**:
  - `200 OK`: `{ "message": "Logout realizado com sucesso" }`

#### `GET /api/auth/me`
* **Descrição**: Valida o access token atual e retorna os dados cadastrais do professor logado.
* **Headers**: `Authorization: Bearer <accessToken>`
* **Respostas**:
  - `200 OK`:
    ```json
    {
      "message": "Dados do usuário obtidos com sucesso",
      "data": {
        "id": "6724fa...",
        "name": "Professora Joana",
        "email": "joana@escola.com"
      }
    }
    ```
  - `401 Unauthorized`: Token não informado ou inválido.
  - `404 Not Found`: Usuário não encontrado no banco.

---

### 3.2. Módulo: Turmas (`/api/classes`)

#### `POST /api/classes`
* **Descrição**: Cria uma turma para o professor autenticado.
* **Headers**: `Authorization: Bearer <accessToken>`
* **Corpo**:
  ```json
  {
    "name": "1º Ano B",
    "year": 2026
  }
  ```
* **Validação**: `name` (min 2, max 20), `year` (number, min 2000).
* **Respostas**:
  - `201 Created`: `{ "message": "Turma criada com sucesso", "data": { "_id": "...", "name": "1º Ano B", "year": 2026, "userId": "..." } }`
  - `409 Conflict`: O professor já possui uma turma com o mesmo nome no mesmo ano.

#### `GET /api/classes`
* **Descrição**: Lista turmas do professor autenticado com suporte a paginação e filtros.
* **Query Parameters**:
  - `page` (opcional, padrão: 1): Número da página.
  - `limit` (opcional, padrão: 10, max: 100): Quantidade por página.
  - `search` (opcional): Filtro parcial insensível a maiúsculas por nome da turma.
  - `year` (opcional): Filtro por ano exato.
  - `sort` (opcional): Campo de ordenação (`name`, `year` ou `createdAt`).
  - `order` (opcional): Direção (`asc` ou `desc`).
* **Respostas**:
  - `200 OK`:
    ```json
    {
      "message": "Turmas listadas com sucesso",
      "data": [ ... ],
      "pagination": { "page": 1, "limit": 10, "total": 5, "totalPages": 1 }
    }
    ```

#### `PUT /api/classes/:id`
* **Descrição**: Altera o nome ou ano de uma turma.
* **Parâmetros**: `id` (ObjectId no path).
* **Segurança**: Valida se a turma pertence ao professor autenticado (`classOwnershipMiddleware`).
* **Respostas**:
  - `200 OK`: Retorna a turma atualizada.
  - `403 Forbidden`: Turma pertence a outro professor.
  - `404 Not Found`: Turma não encontrada.
  - `409 Conflict`: Nome e ano já utilizados por outra turma do professor.

#### `DELETE /api/classes/:id`
* **Descrição**: Exclui a turma especificada e dispara **deleção em cascata** de todos os alunos e desempenhos associados.
* **Segurança**: Protegido por `classOwnershipMiddleware`.
* **Respostas**:
  - `200 OK`: `{ "message": "Turma deletada com sucesso" }`
  - `403 Forbidden` / `404 Not Found`.

---

### 3.3. Módulo: Alunos (`/api/students`)

#### `POST /api/students`
* **Descrição**: Cadastra um aluno em uma turma de posse do professor.
* **Corpo**:
  ```json
  {
    "name": "Lucas Gabriel",
    "birthDate": "2018-04-12",
    "gender": "male",
    "disability": "TDAH",
    "classId": "6724fabc..."
  }
  ```
* **Validação**: `gender` (`male` ou `female`), `birthDate` deve ser anterior ou igual à data atual, `classId` deve ser turma do professor logado.
* **Respostas**:
  - `201 Created`: Estudante criado com sucesso.
  - `403 Forbidden`: Professor não é dono da turma informada.
  - `404 Not Found`: Turma não encontrada.

#### `GET /api/students/class/:classId`
* **Descrição**: Lista estudantes de uma turma com paginação e múltiplos filtros.
* **Query Parameters**:
  - `page`, `limit` (max: 60, padrão: 10).
  - `search`: Busca por trecho do nome do aluno.
  - `gender`: Filtro por sexo (`male` ou `female`).
  - `hasDisability`: Booleano (`true` para alunos com deficiência; `false` sem deficiência).
  - `disability`: Busca textual pelo nome da deficiência (ex: `autismo`).
  - `sort`: `name`, `birthDate`, `gender` ou `createdAt`.
  - `order`: `asc` ou `desc`.
* **Respostas**:
  - `200 OK`: Lista paginada de estudantes.

#### `GET /api/students/:id`
* **Descrição**: Obtém os dados de um estudante pelo seu identificador.
* **Segurança**: `studentOwnershipMiddleware` (valida se o aluno pertence a uma turma do professor logado).
* **Respostas**:
  - `200 OK`: `{ "message": "Aluno(a) listado(a) com sucesso", "data": { ... } }`

#### `PUT /api/students/:id`
* **Descrição**: Atualiza dados cadastrais de um estudante existente.
* **Corpo** (campos parciais): `name`, `birthDate`, `gender`, `disability`.
* **Respostas**:
  - `200 OK`: `{ "message": "Aluno(a) atualizado(a) com sucesso", "data": { ... } }`

#### `DELETE /api/students/:id`
* **Descrição**: Exclui o estudante e remove automaticamente todos os registros de desempenho vinculados.
* **Respostas**:
  - `200 OK`: `{ "message": "Aluno(a) deletado(a) com sucesso" }`

---

### 3.4. Módulo: Desempenho Escolar (`/api/performances`)

#### `POST /api/performances`
* **Descrição**: Registra o parecer de desenvolvimento de um aluno para determinado mês e ano.
* **Corpo**:
  ```json
  {
    "studentId": "6724f...",
    "classId": "6724c...",
    "month": 3,
    "year": 2026,
    "description": "Excelente desenvolvimento na interação social e motora durante o período."
  }
  ```
* **Validações e Regras**:
  - `month`: inteiro de 1 a 12.
  - `year`: inteiro >= 2000.
  - `description`: mínimo de 5 caracteres.
  - Verificação de posse: a turma deve pertencer ao professor logado (HTTP 403 se não for).
  - Verificação de vínculo: o aluno deve pertencer à turma informada (HTTP 400 se pertencer a outra turma).
  - Verificação de unicidade: não pode haver mais de um desempenho registrado para o mesmo aluno no mesmo mês e ano (HTTP 409).
* **Respostas**:
  - `201 Created`: Desempenho criado.

#### `GET /api/performances/student/:studentId`
* **Descrição**: Lista o histórico de desempenhos de um aluno com paginação e filtros.
* **Query Parameters**:
  - `page`, `limit` (padrão: 12, max: 100).
  - `year`, `month`: Filtros numéricos.
  - `search`: Busca textual na descrição.
  - `sort`: `year`, `month` ou `createdAt`.
  - `order`: `asc` ou `desc`.
* **Respostas**:
  - `200 OK`: Histórico paginado de desempenhos.

#### `GET /api/performances/student/:studentId/month`
* **Descrição**: Busca o desempenho específico de um aluno em determinado mês e ano.
* **Query Parameters Obrigatórios**:
  - `month` (1 a 12).
  - `year` (>= 2000).
* **Respostas**:
  - `200 OK`: Desempenho correspondente.
  - `404 Not Found`: Nenhum registro encontrado para a combinação solicitada.

#### `PUT /api/performances/:id`
* **Descrição**: Atualiza o texto descritivo de uma avaliação mensal.
* **Corpo**:
  ```json
  {
    "description": "Texto descritivo revisado e complementado."
  }
  ```
* **Respostas**:
  - `200 OK`: Desempenho atualizado.

#### `DELETE /api/performances/:id`
* **Descrição**: Exclui um registro de desempenho por ID.
* **Respostas**:
  - `200 OK`: `{ "message": "Desempenho deletado com sucesso" }`
