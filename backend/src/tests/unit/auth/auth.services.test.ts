import { describe, it, expect, vi, afterEach } from "vitest";
import { Auth } from "../../../modules/auth/auth.model";
import { setupAuthExists, setupAuthByIdExists } from "../../helpers/setupAuthExists";
import { setupBcryptCompare, setupBcryptHash, setupJwtSign, setupJwtVerify } from "../../helpers/setupAuthMocks";
import { fakeAuth, fakeAuthWithRefreshToken } from "../../mocks/auth";
import { loginService, registerService, refreshTokenService, logoutService, meService } from "../../../modules/auth/auth.services";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authConfig } from "../../../config/auth";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("registerService", () => {

    describe("Sucesso", () => {

        it("deve registrar um usuário com sucesso", async() => {

            setupAuthExists(null);

            setupBcryptHash();

            vi.spyOn(Auth, "create")
                .mockResolvedValue(fakeAuth() as any);

            const result = await registerService(
                "Luís",
                "luis@email.com",
                "123456",
            );

            expect(result.error).toBe(false);

            expect(Auth.findOne).toHaveBeenCalledWith({
                email: "luis@email.com",
            });

            expect(bcrypt.hash).toHaveBeenCalledWith(
                "123456",
                10,
            );
            
            expect(Auth.create).toHaveBeenCalledWith({
                name: "Luís",
                email: "luis@email.com",
                password: "hashed-password",
            });

            if (!result.error) {
                expect(result.data).toEqual({
                    id: "user123",
                    name: "Luís",
                    email: "luis@email.com",
                });
            }
        });
    });

    describe("Erros", () => {
                
        it("deve retornar erro quando o email já estiver cadastrado", async() => {

            setupAuthExists(fakeAuth());

            const result = await registerService(
                "Luís",
                "luis@email.com",
                "123456",
            ); 
            
            expect(result.error).toBe(true);

            if(result.error){
                expect(result.status).toBe(409);
                expect(result.message).toBe("Email já cadastrado");
            }
        });

        it("não deve criptografar a senha quando o email já existir", async() => {

            setupAuthExists(fakeAuth());

            const hashSpy = vi.spyOn(bcrypt, "hash");

            const result = await registerService(
                "Luís",
                "luis@email.com",
                "123456",
            ); 

            expect(hashSpy).not.toHaveBeenCalled();
            
            expect(result.error).toBe(true);

            if(result.error){
                expect(result.status).toBe(409);
                expect(result.message).toBe("Email já cadastrado");
            }
        });

        it("não deve criar usuário quando o email já existir", async() => {

            setupAuthExists(fakeAuth());

            const createSpy = vi.spyOn(Auth, "create");

            const result = await registerService(
                "Luís",
                "luis@email.com",
                "123456",
            ); 

            expect(createSpy).not.toHaveBeenCalled();
            
            expect(result.error).toBe(true);

            if(result.error){
                expect(result.status).toBe(409);
                expect(result.message).toBe("Email já cadastrado");
            }
        });
    })

});

describe("loginService", () => {

    describe("Sucesso", () => {
        
        it("deve realizar login com sucesso", async () => {

            const fakeUser = fakeAuthWithRefreshToken();

            setupAuthExists(fakeUser);

            setupBcryptCompare(true);

            setupJwtSign();

            const result = await loginService(
                "luis@email.com",
                "123456",
            );

            expect(Auth.findOne).toHaveBeenCalledWith({
                email: "luis@email.com",
            });

            expect(bcrypt.compare).toHaveBeenCalledWith(
                "123456",
                "hashed-password",
            );

            expect(jwt.sign).toHaveBeenNthCalledWith(
                1,
                {
                    id: "user123",
                },
                authConfig.accessSecret,
                {
                    expiresIn: authConfig.accessExpiresIn,
                },
            );

            expect(jwt.sign).toHaveBeenNthCalledWith(
                2,
                {
                    id: "user123",
                },
                authConfig.refreshSecret,
                {
                    expiresIn: authConfig.refreshExpiresIn,
                },
            );

            expect(fakeUser.save).toHaveBeenCalled();

            expect(result.error).toBe(false);

            if (!result.error) {
                expect(result.data).toEqual({
                    accessToken: "fake-access-token",
                    refreshToken: "fake-refresh-token",

                    user: {
                        id: "user123",
                        name: "Luís",
                        email: "luis@email.com",
                    },
                });
            }
        });
    })

    describe("Erros", () => {

        it("deve retornar erro quando o email não existir", async () => {

            setupAuthExists(null);

            const result = await loginService(
                "luis@email.com",
                "123456",
            );

            expect(Auth.findOne).toHaveBeenCalledWith({
                email: "luis@email.com",
            });

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Email ou senha inválidos",
                );
            }
        });

        it("não deve comparar senha quando o usuário não existir", async () => {

            setupAuthExists(null);

            const compareSpy = vi.spyOn(bcrypt, "compare");

            const result = await loginService(
                "luis@email.com",
                "123456",
            );

            expect(compareSpy).not.toHaveBeenCalled();

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Email ou senha inválidos",
                );
            }           
        });

        it("não deve gerar tokens quando o usuário não existir", async () => {

            setupAuthExists(null);

            const signSpy = vi.spyOn(jwt, "sign");

            const result = await loginService(
                "luis@email.com",
                "123456",
            );

            expect(signSpy).not.toHaveBeenCalled();

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Email ou senha inválidos",
                );
            }
        });

        it("não deve salvar refreshToken quando o usuário não existir", async () => {

            const fakeUser = fakeAuthWithRefreshToken();

            setupAuthExists(null);

            await loginService(
                "luis@email.com",
                "123456",
            );

            expect(fakeUser.save).not.toHaveBeenCalled();

        });

        it("deve retornar erro quando a senha estiver incorreta", async () => {

            const fakeUser = fakeAuthWithRefreshToken();

            setupAuthExists(fakeUser);

            setupBcryptCompare(false);

            const result = await loginService(
                "luis@email.com",
                "123456",
            );

            expect(bcrypt.compare).toHaveBeenCalledWith(
                "123456",
                "hashed-password",
            );

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Email ou senha inválidos",
                );
            }
        });

        it("não deve gerar tokens quando a senha estiver incorreta", async () => {

            const fakeUser = fakeAuthWithRefreshToken();

            setupAuthExists(fakeUser);

            setupBcryptCompare(false);

            const signSpy = vi.spyOn(jwt, "sign");

            const result = await loginService(
                "luis@email.com",
                "123456",
            );

            expect(bcrypt.compare).toHaveBeenCalledWith(
                "123456",
                "hashed-password",
            );

            expect(signSpy).not.toHaveBeenCalled();

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Email ou senha inválidos",
                );
            }
        });

        it("não deve salvar refreshToken quando a senha estiver incorreta", async () => {

            const fakeUser = fakeAuthWithRefreshToken();

            setupAuthExists(fakeUser);

            setupBcryptCompare(false);

            const result = await loginService(
                "luis@email.com",
                "123456",
            );

            expect(fakeUser.save).not.toHaveBeenCalled();

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Email ou senha inválidos",
                );
            }  
        });
    })

});

describe("refreshTokenService", () => {

    describe("Sucesso", () => {

        it("deve gerar novo accessToken com sucesso", async()=> {

            const fakeUser = fakeAuthWithRefreshToken();

            setupJwtVerify({
                id: "user123",
            });

            setupAuthByIdExists(fakeUser);

            setupJwtSign();

            const result = await refreshTokenService(
                "refresh-token",
            ); 
            
            expect(jwt.verify).toHaveBeenCalledWith(
                "refresh-token",
                authConfig.refreshSecret,
            );

            expect(Auth.findById).toHaveBeenCalledWith(
                "user123",
            );

            expect(jwt.sign).toHaveBeenNthCalledWith(
                1,
                {
                    id: "user123",
                },
                authConfig.accessSecret,
                {
                    expiresIn: authConfig.accessExpiresIn,
                },
            );

            expect(result.error).toBe(false);

            if (!result.error) {
                expect(result.data).toEqual({
                    accessToken: "fake-access-token",
                });
            }
        })
    })

    describe("Erros", () => {

        it("deve retornar erro quando o jwt.verify lançar exceção", async() => {

            vi.spyOn(jwt, "verify")
                .mockImplementation(() => {
                    throw new Error("invalid");
                });

            const result = await refreshTokenService(
                "refresh-token",
            );

            expect(result.error).toBe(true);

            if(result.error){
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Refresh token inválido",
                );
            }
        });

        it("deve retornar erro quando o usuário não existir", async() => {

            setupJwtVerify({
                id: "user123",
            });

            setupAuthByIdExists(null);

            const result = await refreshTokenService(
                "refresh-token",
            );

            expect(jwt.verify).toHaveBeenCalledWith(
                "refresh-token",
                authConfig.refreshSecret,
            );

            expect(Auth.findById).toHaveBeenCalledWith(
                "user123",
            );

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Refresh token inválido",
                );
            } 
        });

        it("deve retornar erro quando o refreshToken salvo for diferente do recebido", async() => {

            setupJwtVerify({
                id: "user123",
            });

            const fakeUser = {
                ...fakeAuthWithRefreshToken(),
                refreshToken: "outro-token",
            };

            setupAuthByIdExists(fakeUser);

            const signSpy = vi.spyOn(jwt, "sign");

            const result = await refreshTokenService(
                "refresh-token",
            );

            expect(signSpy).not.toHaveBeenCalled();

            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(401);
                expect(result.message).toBe(
                    "Refresh token inválido",
                );
            }
        });
    })

});

describe("logoutService", () => {

    describe("Sucesso", () => {

        it("deve remover o refreshToken do usuário", async() => {

            const fakeUser = fakeAuthWithRefreshToken();

            setupAuthExists(fakeUser);

            const result = await logoutService(
                "refresh-token",
            );

            expect(Auth.findOne).toHaveBeenCalledWith({
                refreshToken: "refresh-token",
            });

            expect(fakeUser.refreshToken).toBeNull();

            expect(fakeUser.save).toHaveBeenCalled();

            expect(result.error).toBe(false);

            if (!result.error) {
                expect(result.data).toBeUndefined();
            }
        });

        it("deve retornar sucesso quando o refreshToken não existir", async () => {

            setupAuthExists(null);

            const result = await logoutService(
                "refresh-token",
            );

            expect(Auth.findOne).toHaveBeenCalledWith({
                refreshToken: "refresh-token",
            });

            expect(result.error).toBe(false);

            if (!result.error) {
                expect(result.data).toBeUndefined();
            }
        });

        it("deve retornar sucesso sem consultar o banco quando o refreshToken for vazio ou indefinido", async () => {

            const spy = vi.spyOn(Auth, "findOne");

            const result = await logoutService("");

            expect(spy).not.toHaveBeenCalled();
            expect(result.error).toBe(false);

            if (!result.error) {
                expect(result.data).toBeUndefined();
            }
        });      
    })

});

describe("meService", () => {

    describe("Sucesso", () => {

        it("deve retornar os dados do usuário autenticado com sucesso", async () => {

            setupAuthByIdExists(fakeAuth());

            const result = await meService("user123");

            expect(Auth.findById).toHaveBeenCalledWith("user123");
            expect(result.error).toBe(false);

            if (!result.error) {
                expect(result.data).toEqual({
                    id: "user123",
                    name: "Luís",
                    email: "luis@email.com",
                });
            }
        });
    });

    describe("Erros", () => {

        it("deve retornar erro quando o usuário não for encontrado", async () => {

            setupAuthByIdExists(null);

            const result = await meService("user123");

            expect(Auth.findById).toHaveBeenCalledWith("user123");
            expect(result.error).toBe(true);

            if (result.error) {
                expect(result.status).toBe(404);
                expect(result.message).toBe("Usuário não encontrado");
            }
        });
    });
});