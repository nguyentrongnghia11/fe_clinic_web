export interface Clinic {
  id: string;
  title: string;
  rating: number;
  type: string;
  address: string;
  phone: string;
  city: string;
  specialties: string[];
  img: string;
}

export interface Branch {
  id: string;
  code: string;
  slug?: string | null;
  name: string;
  address: string | null;
  province?: string | null;
  district?: string | null;
  ward?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  phoneNumber: string | null;
  email?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  operatingHours?: string | null;
  openTime?: string | null;
  closeTime?: string | null;
  timezone?: string | null;
  isActive?: boolean;
}
