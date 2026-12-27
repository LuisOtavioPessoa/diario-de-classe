import {
  apiRequest,
  clearAccessToken,
  getPublicApiBaseUrl,
  refreshAccessToken,
  setAccessToken,
} from "@/lib/api-client";
import type {
  ApiSuccessResponse,
  LoginSessionResponse,
  RegisterResponse,
  UserResponse,
} from "@/types/api";

interface RequestCallbacks {
  onSlowRequest?: () => void;
  signal?: AbortSignal;
}

export async function registerAccount(
  input: { name: string; email: string; password: string },
  callbacks: RequestCallbacks = {}
): Promise<ApiSuccessResponse<RegisterResponse>> {
  return apiRequest<ApiSuccessResponse<RegisterResponse>>(
    `${getPublicApiBaseUrl()}/api/auth/register`,
    {
      method: "POST",
      body: {
        name: input.name,
        email: input.email.trim().toLowerCase(),
        password: input.password,
      },
      errorContext: "register",
      onSlowRequest: callbacks.onSlowRequest,
      signal: callbacks.signal,
    }
  );
}

export async function loginWithSession(
  input: { email: string; password: string; sharedComputer: boolean },
  callbacks: RequestCallbacks = {}
): Promise<ApiSuccessResponse<LoginSessionResponse>> {
  const response = await apiRequest<ApiSuccessResponse<LoginSessionResponse>>(
    "/api/session/login",
    {
      method: "POST",
      body: {
        email: input.email.trim().toLowerCase(),
        password: input.password,
        sharedComputer: input.sharedComputer,
      },
      errorContext: "login",
      onSlowRequest: callbacks.onSlowRequest,
      signal: callbacks.signal,
    }
  );

  setAccessToken(response.data.accessToken);
  return response;
}

export async function refreshSession(): Promise<string | null> {
  return refreshAccessToken();
}

export async function logoutSession(): Promise<void> {
  try {
    await apiRequest<{ message: string }>("/api/session/logout", {
      method: "POST",
      errorContext: "session",
    });
  } finally {
    clearAccessToken();
  }
}

export async function fetchCurrentUser(): Promise<
  ApiSuccessResponse<UserResponse>
> {
  return apiRequest<ApiSuccessResponse<UserResponse>>(
    `${getPublicApiBaseUrl()}/api/auth/me`,
    {
      method: "GET",
      requiresAuth: true,
      errorContext: "session",
    }
  );
}
