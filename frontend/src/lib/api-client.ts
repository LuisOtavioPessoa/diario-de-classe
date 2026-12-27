// Cliente HTTP compartilhado:
// - envia Authorization: Bearer <accessToken> mantido apenas em memória;
// - em 401, executa uma única renovação compartilhada via /api/session/refresh;
// - trata cold start e erros de rede.
export {};
