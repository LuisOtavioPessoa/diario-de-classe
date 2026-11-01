# 🏛️ Arquitetura do Sistema — Diário de Classe

Este documento detalha os componentes reais, as responsabilidades de cada camada, o fluxo de dados e os padrões adotados no projeto **Diário de Classe**.

---

## 1. Visão Geral da Arquitetura

O projeto é estruturado como um **Monorepo** contendo duas aplicações principais:

```
diario-de-classe/
├── backend/          # API REST Node.js + Express + TypeScript + Mongoose
├── frontend/         # Aplicação Next.js + React + TailwindCSS (em fase de scaffolding)
├── docs/             # Documentação técnica aprofundada do sistema
├── vitest.config.ts  # Configuração global da suíte de testes Vitest
└── package.json      # Dependências de teste e scripts raiz
```

### Diagrama de Comunicação

```mermaid
flowchart TD
    subgraph Cliente ["Cliente / Interface"]
        FE["Frontend (Next.js - Em Desenvolvimento)"]
        SW["Swagger UI (/school-docs)"]
        EXT["Clientes HTTP Externos (Postman, Insomnia)"]
    end

    subgraph Pipeline ["Pipeline de Middlewares (Express)"]
        CORS["CORS Middleware"]
        LOG["Logger Middleware"]
        RL["Rate Limit (100 req / 15 min)"]
        MS["Mongo Sanitize (NoSQL Injection)"]
        PARSER["Body Parsers (JSON & URL-Encoded)"]
        AUTH["Auth Middleware (JWT Bearer)"]
        VAL["Zod Validation Middleware"]
        OID["ObjectId Validation Middleware"]
        OWN["Ownership Middlewares (Class/Student/Performance)"]
    end

    subgraph Modulos ["Camada de Aplicação (Backend)"]
        CTRL["Controllers (Entrada & Formatação HTTP)"]
        SERV["Services (Regras de Negócio & Cascata)"]
        MODELS["Mongoose Models (Auth, Class, Student, Performance)"]
    end

    subgraph Persistencia ["Camada de Dados"]
        MONGO[("MongoDB (Atlas ou Local)")]
    end

    FE --> CORS
    SW --> CORS
    EXT --> CORS

    CORS --> LOG --> RL --> MS --> PARSER --> AUTH
    AUTH --> VAL --> OID --> OWN --> CTRL
    CTRL --> SERV
    SERV --> MODELS
    MODELS --> MONGO
```

---

## 2. Camadas do Backend

O backend segue a arquitetura de **Separação de Responsabilidades por Módulos** (*feature-based modular architecture*):

```
backend/src/
├── @types/          # Extensões de tipagens globais (ex: Express.Request.user)
├── config/          # Carregamento e validação de configurações e variáveis de ambiente
├── docs/            # Configuração e esquemas OpenAPI/Swagger
├── middlewares/     # Middlewares globais e de rota (auth, validação, segurança, logging)
├── modules/         # Módulos funcionais da aplicação
│   ├── auth/        # Autenticação de usuários (registro, login, refresh, me, logout)
│   ├── classes/     # Gerenciamento de turmas
│   ├── students/    # Gerenciamento de estudantes
│   └── performances/# Gerenciamento de desempenhos mensais
├── routes/          # Agregador central de rotas (/api)
├── schemas/         # Esquemas de validação de dados com Zod
├── tests/           # Suíte de testes automatizados (unitários e controllers)
├── types/           # Tipagens TypeScript compartilhadas
├── app.ts           # Inicialização da aplicação Express e pipeline de middlewares
└── server.ts        # Ponto de entrada, conexão com MongoDB e inicialização do servidor HTTP
```

### 2.1. Responsabilidades das Camadas

1. **Routes (`*.routes.ts`)**:
   - Declaração de rotas HTTP.
   - Aplicação de middlewares necessários (autenticação, validação de schema Zod, validação de ObjectId e verificação de ownership).
   - Documentação de endpoints via anotações JSDoc Swagger.

2. **Controllers (`*.controller.ts`)**:
   - Recepção de requisições (`Request`) e respostas (`Response`).
   - Extração de parâmetros de rota (`params`), corpo (`body`), consulta (`query`) e usuário autenticado (`req.user`).
   - Encaminhamento para a camada de serviços (`Services`).
   - Mapeamento de status HTTP e retorno padronizado no formato `{ message?, data?, pagination? }`.
   - Tratamento de exceções inesperadas com resposta HTTP 500.

3. **Services (`*.services.ts`)**:
   - Implementação das regras de negócio e regras de autorização.
   - Execução de consultas e mutações no banco de dados através dos models Mongoose.
   - Gerenciamento de integridade referencial e **deleção em cascata**.
   - Retorno estruturado no formato `ServiceResponse<T>` (`ServiceSuccess` ou `ServiceError`).

4. **Models (`*.model.ts`)**:
   - Definição dos Schemas do Mongoose.
   - Definição de tipos TypeScript (`HydratedDocument`).
   - Configuração de índices compostos únicos para garantir consistência de dados em nível de banco.
   - Ativação de `timestamps: true` (`createdAt` e `updatedAt`).

5. **Middlewares (`src/middlewares/`)**:
   - `authMiddleware`: Validação de tokens JWT Bearer e injeção de `req.user`.
   - `classOwnershipMiddleware`, `studentOwnershipMiddleware`, `performanceOwnershipMiddleware`: Validação de posse do recurso antes de permitir mutação ou consulta.
   - `validate`: Validação assíncrona de `body`, `query` e `params` contra esquemas Zod.
   - `validateObjectId`: Rejeição antecipada de IDs que não correspondem a ObjectIds válidos do MongoDB.
   - `rateLimitMiddleware`: Proteção contra força bruta (100 requisições a cada 15 minutos).
   - `sanitizeMiddleware`: Higienização contra ataques de injeção NoSQL.
   - `loggerMiddleware`: Observabilidade de tráfego (método, URL, status code e tempo em ms).
   - `errorHandler`: Captura centralizada de exceções não tratadas.
   - `notFoundMiddleware`: Resposta padronizada 404 para rotas não mapeadas.

---

## 3. Estado Atual do Frontend

A aplicação frontend reside no diretório `frontend/` e utiliza:
- **Next.js 16.2.4** (App Router)
- **React 19.2.4**
- **TailwindCSS 4**
- **TypeScript 5**

**Status de Implementação**:
- O frontend está em estágio inicial de estruturação (*scaffolding*).
- O layout raiz (`layout.tsx`), estilos globais (`globals.css`) e diretórios de organização (`src/components`, `src/services`, `src/styles`, `src/types`) estão configurados.
- Nenhuma tela, formulário ou consumo de API foi implementado na interface até o momento. Toda a lógica de negócios e persistência reside atualmente no Backend.
