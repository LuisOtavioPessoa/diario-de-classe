import { Auth } from "./auth.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ServiceResponse } from "../../types/service.types";
import { LoginResponse, RegisterResponse, UserResponse } from "../../types/auth.types";
import { authConfig } from "../../config/auth";

export const registerService = async (
    name: string,
    email: string,
    password: string
): Promise<ServiceResponse<RegisterResponse>> => {

    const authExists = await Auth.findOne({
        email,
    });

    if (authExists) {
        return {
            error: true,
            status: 409,
            message: "Email já cadastrado",
        };
    }

    const hashedPassword = await bcrypt.hash(
        password,
        10
    );

    const auth = await Auth.create({
        name,
        email,
        password: hashedPassword,
    });

    return {
        error: false,
        data: {
            id: auth._id.toString(),
            name: auth.name,
            email: auth.email,
        },
    };
};

export const loginService = async (
    email: string,
    password: string
): Promise<ServiceResponse<LoginResponse>> => {

    const auth = await Auth.findOne({
        email,
    });

    if (!auth) {
        return {
            error: true,
            status: 401,
            message: "Email ou senha inválidos",
        };
    }

    const passwordMatch = await bcrypt.compare(
        password,
        auth.password
    );

    if (!passwordMatch) {
        return {
            error: true,
            status: 401,
            message: "Email ou senha inválidos",
        };
    }

    const accessToken = jwt.sign(
        {
            id: auth._id,
        },
        authConfig.accessSecret,
        { 
            expiresIn: authConfig.accessExpiresIn,
        }   
    );

    const refreshToken = jwt.sign(
        {
            id: auth._id,
        },
        authConfig.refreshSecret,
        { 
            expiresIn: authConfig.refreshExpiresIn 
        } 
    );

    auth.refreshToken = refreshToken;

    await auth.save();

    return {
        error: false,
        data: {
            accessToken,
            refreshToken,
            
            user: {
                id: auth._id.toString(),
                name: auth.name,
                email: auth.email,
            },
        },
    };
};

export const refreshTokenService = async (
    refreshToken: string
): Promise<ServiceResponse<{ accessToken: string}>> => {

    try{
        const decoded = jwt.verify(
            refreshToken,
            authConfig.refreshSecret
        ) as 
        { 
            id: string
        };

        const auth = await Auth.findById(decoded.id);

        if(!auth){
            return{
                error: true,
                status: 401,
                message: "Refresh token inválido",
            };
        }

        if(auth.refreshToken !== refreshToken){
            return {
                error: true,
                status: 401,
                message: "Refresh token inválido",
            };
        }

        const accessToken = jwt.sign(
            {
                id: auth._id,
            },
            authConfig.accessSecret,
            { 
                expiresIn: authConfig.accessExpiresIn 
            }
        );

        return{
            error: false,
            data: {
                accessToken,
            },
        };
    } catch {

        return {
            error: true,
            status: 401,
            message: "Refresh token inválido",
        };
    }
};

export const logoutService = async (
    refreshToken: string
): Promise<ServiceResponse> => {

  if (!refreshToken?.trim()) {
    return {
      error: false,
      data: undefined,
    };
  }

  const auth = await Auth.findOne({
    refreshToken,
  });

  if (auth) {

    auth.refreshToken = null;

    await auth.save();
  }

  return {
    error: false,
    data: undefined,
  };
};

export const meService = async (
    userId: string
): Promise<ServiceResponse<UserResponse>> => {

    const auth = await Auth.findById(userId);

    if (!auth) {
        return {
            error: true,
            status: 404,
            message: "Usuário não encontrado",
        };
    }

    return {
        error: false,
        data: {
            id: auth._id.toString(),
            name: auth.name,
            email: auth.email,
        },
    };
};