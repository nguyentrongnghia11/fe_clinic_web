import api from '@/common/utils/api';
import { IUser, IUserUpdate } from '../models/user.model';

export class UserService {
  // Get current user profile
  static async getCurrentUser(): Promise<IUser> {
    const response = await api.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  }

  // Update current user profile
  static async updateProfile(data: IUserUpdate): Promise<IUser> {
    const response = await api.put('/users/me', data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    }); 
    return response.data;
  }

  // Get user by ID
  static async getUserById(id: string): Promise<IUser> {
    const response = await api.get(`/users/${id}`);
    return response.data;
  }

  // Update user by ID (admin/manager only)
  static async updateUser(id: string, data: IUserUpdate): Promise<IUser> {
    const response = await api.put(`/users/${id}`, data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  }

  // Update avatar (custom endpoint - needs to be added to backend)
  static async updateAvatar(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    
    const response = await api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    
    return response.data;
  }

  // Change password
  static async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const response = await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    }, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  }

  // Get user transactions
  static async getUserTransactions(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{ data: any[]; total: number; page: number; totalPages: number }> {
    const response = await api.get('/transactions/my', {
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  }
} 