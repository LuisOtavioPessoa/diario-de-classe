# 🗄️ Modelagem e Banco de Dados — Diário de Classe

Este documento detalha o modelo de dados, as coleções, os relacionamentos, as restrições de integridade e os índices do banco de dados **MongoDB** no projeto **Diário de Classe**.

---

## 1. Diagrama Entidade-Relacionamento (ERD)

```mermaid
erDiagram
    Auth ||--o{ Class : "possui (1:N)"
    Class ||--o{ Student : "contém (1:N)"
    Class ||--o{ Performance : "contextualiza (1:N)"
    Student ||--o{ Performance : "avalia (1:N)"

    Auth {
        ObjectId _id PK
        string name "Nome completo"
        string email UK "E-mail único do professor"
        string password "Hash bcryptjs"
        string refreshToken "Token de refresh ativo (ou null)"
        date createdAt "Timestamp criação"
        date updatedAt "Timestamp atualização"
    }

    Class {
        ObjectId _id PK
        string name "Nome da turma (ex: 1º Ano A)"
        number year "Ano letivo (min: 2000)"
        ObjectId userId FK "Referência ao Auth"
        date createdAt
        date updatedAt
    }

    Student {
        ObjectId _id PK
        string name "Nome do aluno"
        date birthDate "Data de nascimento (<= hoje)"
        string gender "male | female"
        string disability "Deficiência ou null"
        ObjectId classId FK "Referência à Class"
        date createdAt
        date updatedAt
    }

    Performance {
        ObjectId _id PK
        ObjectId studentId FK "Referência ao Student"
        ObjectId classId FK "Referência à Class"
        number month "Mês (1 a 12)"
        number year "Ano (min: 2000)"
        string description "Parecer descritivo (min: 5 chars)"
        date createdAt
        date updatedAt
    }
```

---

## 2. Coleções e Esquemas Mongoose

### 2.1. Coleção: `auths` (Model: `Auth`)
Arquivo: [`backend/src/modules/auth/auth.model.ts`](file:///c:/diario-de-classe/backend/src/modules/auth/auth.model.ts)

Armazena as contas de acesso dos professores.

| Campo | Tipo Mongoose | Tipo TypeScript | Restrições / Validações | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `Schema.Types.ObjectId` | `Types.ObjectId` | Chave primária gerada pelo MongoDB | Identificador único |
| `name` | `String` | `string` | `required: true`, `trim: true` | Nome do professor |
| `email` | `String` | `string` | `required: true`, `unique: true`, `trim: true`, `lowercase: true` | E-mail corporativo/pessoal |
| `password` | `String` | `string` | `required: true`, `minlength: 8` | Hash da senha (armazenado via bcryptjs) |
| `refreshToken`| `String` | `string \| null` | `default: null` | Token JWT de renovação ativo |
| `createdAt` | `Date` | `Date` | Gerado automaticamente por `timestamps: true` | Data de criação |
| `updatedAt` | `Date` | `Date` | Gerado automaticamente por `timestamps: true` | Data da última alteração |

---

### 2.2. Coleção: `classes` (Model: `Class`)
Arquivo: [`backend/src/modules/classes/classes.model.ts`](file:///c:/diario-de-classe/backend/src/modules/classes/classes.model.ts)

Armazena as turmas criadas por cada professor.

| Campo | Tipo Mongoose | Tipo TypeScript | Restrições / Validações | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `Schema.Types.ObjectId` | `Types.ObjectId` | Chave primária | Identificador único da turma |
| `name` | `String` | `string` | `required: true`, `trim: true` | Identificação (ex: "Jardim I - Tarde") |
| `year` | `Number` | `number` | `required: true`, `min: 2000` | Ano letivo de vigência |
| `userId` | `Schema.Types.ObjectId` | `Types.ObjectId` | `required: true`, `ref: "Auth"` | ID do professor proprietário |
| `createdAt` | `Date` | `Date` | `timestamps: true` | Data de criação |
| `updatedAt` | `Date` | `Date` | `timestamps: true` | Data de atualização |

* **Índices**:
  - Índice Composto Único: `{ name: 1, year: 1, userId: 1 }`
  - *Finalidade:* Impede que o mesmo professor crie duas turmas com o mesmo nome no mesmo ano letivo. Professores diferentes podem ter turmas com o mesmo nome.

---

### 2.3. Coleção: `students` (Model: `Student`)
Arquivo: [`backend/src/modules/students/students.model.ts`](file:///c:/diario-de-classe/backend/src/modules/students/students.model.ts)

Registros individuais de alunos pertencentes a uma turma.

| Campo | Tipo Mongoose | Tipo TypeScript | Restrições / Validações | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `Schema.Types.ObjectId` | `Types.ObjectId` | Chave primária | Identificador do aluno |
| `name` | `String` | `string` | `required: true`, `trim: true` | Nome do aluno |
| `birthDate` | `Date` | `Date` | `required: true`, validador customizado: `<= new Date()` | Data de nascimento (não futura) |
| `gender` | `String` | `'male' \| 'female'` | `required: true`, `enum: ['male', 'female']` | Gênero do estudante |
| `disability`| `String` | `string \| null` | `trim: true`, `default: null` | Laudo ou condição (ex: "Autismo", "TDAH") |
| `classId` | `Schema.Types.ObjectId` | `Types.ObjectId` | `required: true`, `ref: "Class"` | Turma em que o aluno está matriculado |
| `createdAt` | `Date` | `Date` | `timestamps: true` | Data de cadastro |
| `updatedAt` | `Date` | `Date` | `timestamps: true` | Data de modificação |

* **Índices**:
  - Índice Composto Único: `{ name: 1, classId: 1 }`
  - *Finalidade:* Evita duplicidade de cadastro do mesmo aluno dentro da mesma turma.

---

### 2.4. Coleção: `performances` (Model: `Performance`)
Arquivo: [`backend/src/modules/performances/performances.model.ts`](file:///c:/diario-de-classe/backend/src/modules/performances/performances.model.ts)

Registros mensais de parecer descritivo de desenvolvimento e aprendizagem do estudante.

| Campo | Tipo Mongoose | Tipo TypeScript | Restrições / Validações | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `Schema.Types.ObjectId` | `Types.ObjectId` | Chave primária | Identificador do desempenho |
| `studentId` | `Schema.Types.ObjectId` | `Types.ObjectId` | `required: true`, `ref: "Student"` | Aluno avaliado |
| `classId` | `Schema.Types.ObjectId` | `Types.ObjectId` | `required: true`, `ref: "Class"` | Turma da avaliação |
| `month` | `Number` | `number` | `required: true`, `min: 1`, `max: 12` | Mês de competência (1 = Jan, 12 = Dez) |
| `year` | `Number` | `number` | `required: true`, `min: 2000` | Ano letivo de competência |
| `description`| `String` | `string` | `required: true`, `trim: true`, `minlength: 5` | Parecer pedagógico detalhado |
| `createdAt` | `Date` | `Date` | `timestamps: true` | Data de inserção |
| `updatedAt` | `Date` | `Date` | `timestamps: true` | Data da última edição do parecer |

* **Índices**:
  - Índice Composto Único: `{ studentId: 1, month: 1, year: 1 }`
  - *Finalidade:* Garante que cada estudante receba no máximo um parecer por mês em cada ano letivo.

---

## 3. Integridade Referencial e Deleção em Cascata

Como o MongoDB é um banco NoSQL orientado a documentos, a integridade referencial foi garantida na **camada de aplicação (Services)**:

1. **Exclusão de Turma (`deleteClassService`)**:
   - Localização: [`classes.services.ts`](file:///c:/diario-de-classe/backend/src/modules/classes/classes.services.ts)
   - Quando uma turma é excluída via `DELETE /api/classes/:id`:
     ```typescript
     await Student.deleteMany({ classId: id });
     await Performance.deleteMany({ classId: id });
     ```
   - Isso elimina imediatamente todos os alunos pertencentes à turma e todos os desempenhos vinculados a eles.

2. **Exclusão de Estudante (`deleteStudentService`)**:
   - Localização: [`students.services.ts`](file:///c:/diario-de-classe/backend/src/modules/students/students.services.ts)
   - Quando um aluno é excluído via `DELETE /api/students/:id`:
     ```typescript
     await Performance.deleteMany({ studentId: id });
     ```
   - Garante que nenhum parecer descritivo fique órfão sem o seu respectivo aluno no sistema.

---

## 4. Estratégia de Migrações

O projeto adota o gerenciamento de esquemas baseado em código pelo **Mongoose ODM**. Índices e regras de validação são aplicados e sincronizados automaticamente na inicialização da conexão com o MongoDB (`mongoose.connect(mongoUri)`). Não há arquivos de migração SQL ou ferramentas como Knex/Prisma/TypeORM no repositório.
