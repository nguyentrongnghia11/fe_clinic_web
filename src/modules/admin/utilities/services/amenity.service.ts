import api from '@/common/utils/api';
import { IAmenity, ICreateAmenityDto, IUpdateAmenityDto } from '../models/amenity.model';

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (!token) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  };
};

export const AdminAmenityService = {
  getAll: async (): Promise<IAmenity[]> => {
    const response = await api.get('/amenitiesapi');
    return response.data;
  },

  getOne: async (id: string): Promise<IAmenity> => {
    const response = await api.get(`/amenitiesapi/${id}`);
    return response.data;
  },

  create: async (data: ICreateAmenityDto): Promise<IAmenity> => {
    const response = await api.post('/amenitiesapi', data, getAuthHeaders());
    return response.data;
  },

  update: async (id: string, data: IUpdateAmenityDto): Promise<IAmenity> => {
    const response = await api.patch(`/amenitiesapi/${id}`, data, getAuthHeaders());
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/amenitiesapi/${id}`, getAuthHeaders());
  },

  initialize: async (): Promise<void> => {
    await api.post('/amenitiesapi/initialize', {}, getAuthHeaders());
  },
};