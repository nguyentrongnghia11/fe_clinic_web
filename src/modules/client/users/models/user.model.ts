export interface IUser {
  id?: string;
  email: string;
  fullName?: string;
  avatar?: string;
  phone?: string;
  address?: string;
  birthday?: string;
  gender?: 'male' | 'female' | 'other';
  role?: 'personal' | 'agent' | 'broker';
  status?: string;
  bio?: string;
  socialLinks?: {
    facebook?: string;
    zalo?: string;
    youtube?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface IUserUpdate {
  fullName?: string;
  avatar?: string;
  phone?: string;
  address?: string;
  birthday?: string;
  gender?: 'male' | 'female' | 'other';
  role?: 'personal' | 'agent' | 'broker';
  bio?: string;
  socialLinks?: {
    facebook?: string;
    zalo?: string;
    youtube?: string;
  };
}

export const ROLE_LABELS: Record<string, string> = {
  personal: 'Cá nhân',
  agent: 'Môi giới',
  broker: 'Chủ sàn',
}; 