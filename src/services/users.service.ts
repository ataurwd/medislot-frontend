import { apiClient } from '@/lib/axios';
import { ApiResponse, User } from '@/types';

export const usersService = {
  async updateProfile(payload: { name?: string; avatar?: string }): Promise<User> {
    const res = await apiClient.patch<ApiResponse<User>>('/users/me', payload);
    return res.data.data;
  },
};
