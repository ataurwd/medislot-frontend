import { apiClient } from '@/lib/axios';
import { ApiResponse, DoctorSlot } from '@/types';

export const slotsService = {
  async getMySlots(date?: string): Promise<DoctorSlot[]> {
    const res = await apiClient.get<ApiResponse<DoctorSlot[]>>('/slots/me', {
      params: date ? { date } : undefined,
    });
    return res.data.data || [];
  },

  async createSlot(payload: { date: string; startAt: string; endAt: string }): Promise<DoctorSlot> {
    const res = await apiClient.post<ApiResponse<DoctorSlot>>('/slots', payload);
    return res.data.data;
  },

  async createBatchSlots(payload: {
    date: string;
    startAt: string;
    endAt: string;
    slotDurationMinutes: number;
  }): Promise<DoctorSlot[]> {
    const res = await apiClient.post<ApiResponse<DoctorSlot[]>>('/slots/batch', payload);
    return res.data.data || [];
  },

  async updateSlot(
    id: string,
    payload: { date?: string; startAt?: string; endAt?: string }
  ): Promise<DoctorSlot> {
    const res = await apiClient.patch<ApiResponse<DoctorSlot>>(`/slots/${id}`, payload);
    return res.data.data;
  },

  async deleteSlot(id: string): Promise<void> {
    await apiClient.delete(`/slots/${id}`);
  },
};
