# 🛡️ Segurança e Proteção de Dados — Diário de Classe

Este documento detalha as camadas de segurança, políticas de autenticação, proteção contra ataques comuns e controles de acesso implementados na API do **Diário de Classe**.

---

## 1. Camadas de Defesa

O sistema adota uma abordagem de **defesa em profundidade** (*Defense in Depth*), distribuindo controles de segurança em múltiplos níveis do ciclo de vida da requisição:

```mermaid
flowchart LR
    A["Cliente HTTP"] --> B["CORS Protection"]
    B --> C["Rate Limiting"]
    C --> D["Sanitização NoSQL"]
    D --> E["Autenticação JWT"]
    E --> F["Validação de Entrada Zod"]
    F --> G["Validação de ObjectId"]
    G --> H["Middlewares de Ownership"]
    H --> I["Regras de Negócio Seguras"]
```

---

## 2. Autenticação e Gestão de Sessão

### 2.1. Criptografia de Senhas
- As senhas dos usuários nunca são armazenadas em texto simples.
- É utilizado o algoritmo de hashing seguro **`bcryptjs`** com fator de custo de **10 rounds de salt** ([`auth.services.ts`](file:///c:/diario-de-classe/backend/src/modules/auth/auth.services.ts)).
- A validação prévia com Zod exige complexidade mínima: mínimo de 8 caracteres, pelo menos uma letra maiúscula e um número.

### 2.2. Estratégia de Tokens JWT (Access + Refresh)
- **Access Token**:
  - Duração: **15 minutos** (`15m`).
  - Assinado com a chave secreta `JWT_ACCESS_SECRET`.
  - Contém apenas o identificador essencial do usuário (`{ id: string }`).
  - Enviado pelo cliente no cabeçalho `Authorization: Bearer <token>`.
- **Refresh Token**:
  - Duração: **7 dias** (`7d`).
  - Assinado com a chave secreta separada `JWT_REFRESH_SECRET`.
  - Persistido no banco de dados na coleção `Auth`.
  - Ao fazer logout, o token persistido é revogado imediatamente (`auth.refreshToken = null`).

---

## 3. Controle de Acesso e Autorização (Ownership)

Para evitar vulnerabilidades de **Referência Direta Insegura a Objetos (IDOR - Insecure Direct Object References)**, o sistema implementa validação estrita de propriedade em todas as entidades:

1. **`classOwnershipMiddleware`**:
   - Intercepta requisições que alteram ou excluem turmas (`/:id`).
   - Verifica se o `userId` registrado na turma coincide com o ID do usuário autenticado no token. Caso contrário, retorna `HTTP 403 Forbidden`.
2. **`studentOwnershipMiddleware`**:
   - Intercepta requisições de estudantes.
   - Localiza o estudante, consulta a sua turma e valida se a turma pertence ao professor autenticado.
3. **`performanceOwnershipMiddleware`**:
   - Intercepta alterações ou exclusões de desempenhos (`/:id`).
   - Localiza o registro de desempenho, consulta a turma vinculada e garante que a turma pertence ao usuário autenticado.
4. **Verificação em `createPerformanceService`**:
   - Valida tanto a posse da turma pelo professor quanto o fato de o estudante pertencer legitimamente à turma especificada.

---

## 4. Proteção contra Ataques de Rede e Aplicação

### 4.1. Prevenção de Força Bruta e DoS (Rate Limiting)
- Implementado via **`express-rate-limit`** em [`rateLimit.middleware.ts`](file:///c:/diario-de-classe/backend/src/middlewares/rateLimit.middleware.ts).
- Configuração: máximo de **100 requisições por janela de 15 minutos** por IP.
- Resposta padrão em caso de excesso: `HTTP 429 Too Many Requests` com mensagem explicativa.

### 4.2. Prevenção de Injeção NoSQL (NoSQL Injection)
- Implementado via **`express-mongo-sanitize`** em [`sanitizeMiddleware`](file:///c:/diario-de-classe/backend/src/middlewares/sanitize.middleware.ts).
- O middleware varre recursivamente `req.body`, `req.query` e `req.params`, removendo ou substituindo operadores restritos do MongoDB (como chaves iniciadas por `$` ou `.`).

### 4.3. Validação Rigorosa de Entrada (Data Sanitization & Zod)
- Todas as rotas contam com esquemas de validação declarativos do **`Zod`**.
- Garante tipagem estrita, aplicação de `.trim()`, tamanhos mínimos e máximos, validação de regex e rejeição de campos desconhecidos.

### 4.4. Validação de Formato de Identificadores (ObjectId)
- Implementado via [`validateObjectId.middleware.ts`](file:///c:/diario-de-classe/backend/src/middlewares/validateObjectId.middleware.ts).
- Rejeita qualquer parâmetro de ID que não seja uma representação válida de ObjectId de 24 caracteres hexadecimais, retornando `HTTP 400 Bad Request` antes de disparar consultas no banco.

### 4.5. Política de Compartilhamento de Recursos (CORS)
- Middleware `cors` configurado em [`app.ts`](file:///c:/diario-de-classe/backend/src/app.ts).
- Restringe a origem das chamadas HTTP via variável de ambiente `FRONTEND_URL` (com fallback para `http://localhost:3000` em desenvolvimento local).
- Habilita `credentials: true` para suportar tráfego autenticado.

---

## 5. Boas Práticas Operacionais

- **Proteção de Segredos**: Nenhuma chave secreta, token ou string de conexão com credenciais reais é comitada no Git. O arquivo `.gitignore` protege os arquivos `.env`.
- **Arquivo de Exemplo Seguro**: O arquivo [`backend/.env.example`](file:///c:/diario-de-classe/backend/.env.example) serve como referência de configuração com chaves de exemplo fictícias.
- **Validação de Variáveis no Startup**: O arquivo [`backend/src/config/env.ts`](file:///c:/diario-de-classe/backend/src/config/env.ts) valida as variáveis críticas (`PORT`, `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`) na inicialização da aplicação, interrompendo o processo imediatamente caso falte alguma configuração essencial.
