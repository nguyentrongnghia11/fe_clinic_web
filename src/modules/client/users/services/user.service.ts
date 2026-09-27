import api from '@/common/utils/api';
import { unwrapNestResponse } from '@/lib/api-client';
import { IUser, IUserUpdate } from '../models/user.model';

export class UserService {
  // Get current user profile
  static async getCurrentUser(): Promise<IUser> {
    const response = await api.get('/auth/status');
    return unwrapNestResponse<IUser>(response.data);
  }

  // Update current user profile
  static async updateProfile(data: IUserUpdate): Promise<IUser> {
    const response = await api.put('/users/me', data); 
    return response.data;
  }

  // Get user by ID
  static async getUserById(id: string): Promise<IUser> {
    const response = await api.get(`/users/${id}`);
    return response.data;
  }

  // Update user by ID (admin/manager only)
  static async updateUser(id: string, data: IUserUpdate): Promise<IUser> {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  }

  // Update avatar (custom endpoint - needs to be added to backend)
  static async updateAvatar(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    
    const response = await api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  // Change password
  static async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const response = await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  }

  // Get user transactions
  static async getUserTransactions<T>(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{ data: T[]; total: number; page: number; totalPages: number }> {
    const response = await api.get('/transactions/my', { params });
    return response.data;
  }

  // Get patient profiles of logged-in user
  static async getPatientProfiles(): Promise<any[]> {
    const { getPatientProfilesAction } = await import('@/modules/client/booking/actions/booking.actions');
    const res = await getPatientProfilesAction();
    if (!res.success) throw new Error(res.error);
    return res.data || [];
  }

  // Get medical record details for a specific patient profile
  static async getMedicalRecord(patientProfileId: string): Promise<any> {
    const { getMedicalRecordAction } = await import('@/modules/client/booking/actions/booking.actions');
    const res = await getMedicalRecordAction(patientProfileId);
    if (!res.success) throw new Error(res.error);
    return res.data;
  }
}
