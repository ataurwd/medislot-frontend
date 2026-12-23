import { apiClient } from '@/lib/axios';
import { ApiResponse, AppNotification, PaginationMeta } from '@/types';

export interface NotificationsResult {
  notifications: AppNotification[];
  meta: PaginationMeta & { unreadCount: number };
}

export const notificationsService = {
  async getMine(limit = 10): Promise<NotificationsResult> {
    const res = await apiClient.get<ApiResponse<AppNotification[]>>('/notifications', {
      params: { limit },
    });
    const meta = res.data.meta as NotificationsResult['meta'] | undefined;
    return {
      notifications: res.data.data || [],
      meta: meta || { total: 0, page: 1, limit, totalPages: 1, unreadCount: 0 },
    };
  },

  async markAsRead(id: string): Promise<void> {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/notifications/read-all');
  },
};
