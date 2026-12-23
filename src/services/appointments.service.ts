import { apiClient } from '@/lib/axios';
import {
  ApiResponse,
  Appointment,
  AppointmentStats,
  AppointmentStatus,
  PaginationMeta,
} from '@/types';

export const appointmentsService = {
  async bookAppointment(payload: {
    doctorId: string;
    slotId: string;
    patientName: string;
    patientPhone: string;
    reason?: string;
  }): Promise<Appointment> {
    const res = await apiClient.post<ApiResponse<Appointment>>('/appointments', payload);
    return res.data.data;
  },

  async getAppointments(params: {
    status?: AppointmentStatus | '';
    page?: number;
    limit?: number;
  } = {}): Promise<{ appointments: Appointment[]; meta: PaginationMeta }> {
    const cleanParams = {
      ...(params.status ? { status: params.status } : {}),
      page: params.page || 1,
      limit: params.limit || 10,
    };
    const res = await apiClient.get<ApiResponse<Appointment[]>>('/appointments', {
      params: cleanParams,
    });
    return {
      appointments: res.data.data || [],
      meta: res.data.meta || { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },

  async getStats(): Promise<AppointmentStats> {
    const res = await apiClient.get<ApiResponse<AppointmentStats>>('/appointments/stats');
    return res.data.data;
  },

  async updateStatus(
    id: string,
    status: 'Approved' | 'Rejected' | 'Completed'
  ): Promise<Appointment> {
    const res = await apiClient.patch<ApiResponse<Appointment>>(`/appointments/${id}/status`, {
      status,
    });
    return res.data.data;
  },

  async cancelAppointment(id: string): Promise<Appointment> {
    const res = await apiClient.patch<ApiResponse<Appointment>>(`/appointments/${id}/cancel`);
    return res.data.data;
  },
};
