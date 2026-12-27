export interface ApiSuccessResponse<T> {
  message?: string;
  data: T;
}

export interface ZodErrorIssue {
  path: Array<string | number>;
  message: string;
  code?: string;
}

export interface ApiErrorPayload {
  message?: string;
  error?: string;
  errors?: ZodErrorIssue[];
  retryAfterSeconds?: number;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
}

export interface RegisterResponse {
  id: string;
  name: string;
  email: string;
}

export interface LoginResponseBackend {
  accessToken: string;
  refreshToken: string;
  user: UserResponse;
}

export interface LoginSessionResponse {
  accessToken: string;
  user: UserResponse;
}

export interface RefreshResponse {
  accessToken: string;
}
