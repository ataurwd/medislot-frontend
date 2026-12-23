import { apiClient } from '@/lib/axios';
import { ApiResponse, DoctorSlot, PaginationMeta, Specialty, User } from '@/types';

export interface DoctorsQueryParams {
  search?: string;
  specialty?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface DoctorsListResult {
  doctors: User[];
  meta: PaginationMeta;
}

export interface DoctorDetailsResult {
  doctor: User;
  slots: DoctorSlot[];
}

export interface DoctorPatientSummary {
  _id: string;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string;
  totalAppointments: number;
  lastVisitDate: string;
  lastStatus: string;
}

export const doctorsService = {
  async getDoctors(params: DoctorsQueryParams): Promise<DoctorsListResult> {
    const res = await apiClient.get<ApiResponse<User[]>>('/doctors', { params });
    return {
      doctors: res.data.data || [],
      meta: res.data.meta || { total: 0, page: 1, limit: 9, totalPages: 1 },
    };
  },

  async getDoctorById(id: string): Promise<DoctorDetailsResult> {
    const res = await apiClient.get<ApiResponse<DoctorDetailsResult>>(`/doctors/${id}`);
    return res.data.data;
  },

  async getDoctorSlots(doctorId: string, date?: string): Promise<DoctorSlot[]> {
    const res = await apiClient.get<ApiResponse<DoctorSlot[]>>(`/doctors/${doctorId}/slots`, {
      params: date ? { date, status: 'Available' } : { status: 'Available' },
    });
    return res.data.data || [];
  },

  async getSpecialties(): Promise<Specialty[]> {
    const res = await apiClient.get<ApiResponse<Specialty[]>>('/specialties');
    return res.data.data || [];
  },

  async getMyPatients(): Promise<DoctorPatientSummary[]> {
    const res = await apiClient.get<ApiResponse<DoctorPatientSummary[]>>('/doctors/me/patients');
    return res.data.data || [];
  },

  async updateDoctorProfile(
    id: string,
    payload: {
      name?: string;
      avatar?: string;
      doctorProfile?: {
        specialization?: string;
        qualification?: string;
        experience?: number;
        bio?: string;
      };
    }
  ): Promise<User> {
    const res = await apiClient.patch<ApiResponse<User>>(`/doctors/${id}`, payload);
    return res.data.data;
  },
};
