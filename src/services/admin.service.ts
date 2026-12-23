import { apiClient } from '@/lib/axios';
import {
  ApiResponse,
  Appointment,
  AppointmentStatus,
  PaginationMeta,
  Specialty,
  User,
  UserRole,
  UserStatus,
} from '@/types';

export interface AdminStats {
  totalUsers: number;
  totalPatients: number;
  totalDoctors: number;
  verifiedDoctors: number;
  pendingDoctors: number;
  totalSpecialties: number;
  totalAppointments: number;
  pendingAppointments: number;
  approvedAppointments: number;
  completedAppointments: number;
}

export interface CreateDoctorPayload {
  name: string;
  email: string;
  password: string;
  doctorProfile: {
    specialization: string;
    qualification: string;
    experience: number;
    bio: string;
    verificationStatus: 'verified' | 'pending';
  };
}

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const res = await apiClient.get<ApiResponse<AdminStats>>('/admin/stats');
    return res.data.data;
  },

  async getUsers(params: {
    search?: string;
    role?: UserRole | '';
    page?: number;
    limit?: number;
  }): Promise<{ users: User[]; meta: PaginationMeta }> {
    const cleanParams = {
      ...(params.search ? { search: params.search } : {}),
      ...(params.role ? { role: params.role } : {}),
      page: params.page || 1,
      limit: params.limit || 10,
    };
    const res = await apiClient.get<ApiResponse<User[]>>('/admin/users', { params: cleanParams });
    return {
      users: res.data.data || [],
      meta: res.data.meta || { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },

  async updateUserRole(userId: string, role: UserRole): Promise<User> {
    const res = await apiClient.patch<ApiResponse<User>>(`/admin/users/${userId}/role`, { role });
    return res.data.data;
  },

  async updateUserStatus(userId: string, status: UserStatus): Promise<User> {
    const res = await apiClient.patch<ApiResponse<User>>(`/admin/users/${userId}/status`, {
      status,
    });
    return res.data.data;
  },

  async getAllDoctors(page = 1): Promise<{ doctors: User[]; meta: PaginationMeta }> {
    const res = await apiClient.get<ApiResponse<User[]>>('/doctors', {
      params: { includeAll: true, page, limit: 12 },
    });
    return {
      doctors: res.data.data || [],
      meta: res.data.meta || { total: 0, page: 1, limit: 12, totalPages: 1 },
    };
  },

  async createDoctor(payload: CreateDoctorPayload): Promise<User> {
    const res = await apiClient.post<ApiResponse<User>>('/doctors', payload);
    return res.data.data;
  },

  async verifyDoctor(doctorId: string, verificationStatus: 'verified' | 'pending'): Promise<User> {
    const res = await apiClient.patch<ApiResponse<User>>(`/doctors/${doctorId}`, {
      doctorProfile: { verificationStatus },
    });
    return res.data.data;
  },

  async deactivateDoctor(doctorId: string): Promise<void> {
    await apiClient.delete(`/doctors/${doctorId}`);
  },

  async getSpecialties(): Promise<Specialty[]> {
    const res = await apiClient.get<ApiResponse<Specialty[]>>('/specialties', {
      params: { includeInactive: true },
    });
    return res.data.data || [];
  },

  async createSpecialty(payload: { name: string; description: string }): Promise<Specialty> {
    const res = await apiClient.post<ApiResponse<Specialty>>('/specialties', payload);
    return res.data.data;
  },

  async updateSpecialty(
    id: string,
    payload: { name?: string; description?: string; isActive?: boolean }
  ): Promise<Specialty> {
    const res = await apiClient.patch<ApiResponse<Specialty>>(`/specialties/${id}`, payload);
    return res.data.data;
  },

  async deleteSpecialty(id: string): Promise<void> {
    await apiClient.delete(`/specialties/${id}`);
  },

  async getAppointments(params: {
    status?: AppointmentStatus | '';
    page?: number;
    limit?: number;
  }): Promise<{ appointments: Appointment[]; meta: PaginationMeta }> {
    const cleanParams = {
      ...(params.status ? { status: params.status } : {}),
      page: params.page || 1,
      limit: params.limit || 10,
    };
    const res = await apiClient.get<ApiResponse<Appointment[]>>('/admin/appointments', {
      params: cleanParams,
    });
    return {
      appointments: res.data.data || [],
      meta: res.data.meta || { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },
};
