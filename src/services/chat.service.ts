import { apiClient } from '@/lib/axios';
import { ApiResponse, Conversation, Message } from '@/types';

export interface PopulatedConversation extends Conversation {
  patientName?: string;
  doctorName?: string;
  appointmentDate?: string;
  appointmentStartAt?: string;
  unreadCount?: number;
}

export const chatService = {
  async getMyConversations(): Promise<PopulatedConversation[]> {
    const res = await apiClient.get<ApiResponse<PopulatedConversation[]>>('/conversations');
    return res.data.data || [];
  },

  async getOrCreateByAppointment(appointmentId: string): Promise<Conversation> {
    const res = await apiClient.post<ApiResponse<Conversation>>(
      `/conversations/appointment/${appointmentId}`
    );
    return res.data.data;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    const res = await apiClient.get<ApiResponse<Message[]>>(
      `/conversations/${conversationId}/messages`
    );
    return res.data.data || [];
  },

  async sendMessage(conversationId: string, message: string): Promise<Message> {
    const res = await apiClient.post<ApiResponse<Message>>(
      `/conversations/${conversationId}/messages`,
      { message }
    );
    return res.data.data;
  },
};
