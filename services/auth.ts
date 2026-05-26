import { api } from './api';
import type { ApiResponse, LoginResponse, PublicUser } from '@/types';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authService = {
  register: (input: RegisterInput) =>
    api.post<ApiResponse<PublicUser>>('/auth/register', input),

  login: (input: LoginInput) =>
    api.post<LoginResponse>('/auth/login', input),
};
