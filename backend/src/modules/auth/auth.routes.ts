import { Router } from "express";
import { register, login, refresh, logout, me } from "./auth.controller";
import { registerSchema, loginSchema, refreshTokenSchema } from "../../schemas/auth.schemas";
import { validate } from "../../middlewares/validate.middleware";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Cadastrar um novo usuário
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterBody'
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Auth criado com sucesso
 *                 data:
 *                   $ref: '#/components/schemas/RegisterResponse'
 *
 *       409:
 *         description: Email já cadastrado
 *         content:
 *           application/json:
 *             example:
 *               message: Email já cadastrado
 *
 *       400:
 *         description: Erro de validação
 *
 *       500:
 *         description: Erro interno do servidor
 */
router.post(
    "/register", 
    validate(registerSchema), 
    register
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Realizar login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginBody'
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Login realizado com sucesso
 *                 data:
 *                   $ref: '#/components/schemas/LoginResponse'
 *
 *       401:
 *         description: Email ou senha inválidos
 *         content:
 *           application/json:
 *             example:
 *               message: Email ou senha inválidos
 *
 *       400:
 *         description: Erro de validação
 *
 *       500:
 *         description: Erro interno do servidor
 */
router.post(
    "/login", 
    validate(loginSchema), 
    login
);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Gerar novo access token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             refreshToken: "eyJ..."
 *
 *     responses:
 *       200:
 *         description: Novo access token gerado
 *         content:
 *           application/json:
 *             example:
 *               message: Token renovado com sucesso
 *               data:
 *                 accessToken: "eyJ..."
 *
 *       401:
 *         description: Refresh token inválido
 */
router.post(
    "/refresh",
    validate(refreshTokenSchema),
    refresh
);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Encerrar sessão do usuário
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             refreshToken: "eyJ..."
 *
 *     responses:
 *       200:
 *         description: Logout realizado com sucesso
 *         content:
 *           application/json:
 *             example:
 *               message: Logout realizado com sucesso
 */
router.post(
    "/logout",
    validate(refreshTokenSchema),
    logout
);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Obter dados do usuário autenticado
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do usuário obtidos com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Dados do usuário obtidos com sucesso
 *                 data:
 *                   $ref: '#/components/schemas/UserResponse'
 *
 *       401:
 *         description: Token não informado ou inválido
 *
 *       404:
 *         description: Usuário não encontrado
 *         content:
 *           application/json:
 *             example:
 *               message: Usuário não encontrado
 *
 *       500:
 *         description: Erro interno do servidor
 */
router.get(
    "/me",
    authMiddleware,
    me
);

export default router;