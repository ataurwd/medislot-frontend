import { apiClient } from '@/lib/axios';
import { ApiResponse, User } from '@/types';

export const authService = {
  async register(payload: { name: string; email: string; password: string }): Promise<User> {
    const res = await apiClient.post<ApiResponse<User>>('/auth/register', payload);
    return res.data.data;
  },

  async login(payload: { email: string; password: string }): Promise<User> {
    const res = await apiClient.post<ApiResponse<User>>('/auth/login', payload);
    return res.data.data;
  },

  async googleLogin(idToken: string): Promise<User> {
    const res = await apiClient.post<ApiResponse<User>>('/auth/google', { idToken });
    return res.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    return res.data.data;
  },
};
