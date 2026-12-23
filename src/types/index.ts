export type UserRole = 'patient' | 'doctor' | 'admin';
export type UserStatus = 'active' | 'blocked';
export type SlotStatus = 'Available' | 'Booked';
export type AppointmentStatus = 'Pending' | 'Approved' | 'Rejected' | 'Completed' | 'Cancelled';

export interface DoctorProfile {
  specialization: string;
  qualification: string;
  experience: number;
  bio: string;
  verificationStatus: 'pending' | 'verified';
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  doctorProfile?: DoctorProfile;
  createdAt: string;
}

export interface Specialty {
  _id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface DoctorSlot {
  _id: string;
  doctorId: string;
  date: string;
  startAt: string;
  endAt: string;
  status: SlotStatus;
  createdAt: string;
}

export interface Appointment {
  _id: string;
  patientId: string;
  doctorId: string;
  slotId: string;
  date: string;
  startAt: string;
  endAt: string;
  reason?: string;
  status: AppointmentStatus;
  doctorName?: string;
  doctorSpecialty?: string;
  patientName?: string;
  patientPhone?: string;
  patientEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  completed: number;
  cancelled: number;
}

export type NotificationType =
  | 'appointment_requested'
  | 'appointment_status'
  | 'appointment_cancelled'
  | 'doctor_verification'
  | 'account';

export interface AppNotification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}
