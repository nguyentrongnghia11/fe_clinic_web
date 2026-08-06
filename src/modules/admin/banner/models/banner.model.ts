export interface Banner {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  link?: string;
  sortOrder: number;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBannerDto {
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  link?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateBannerDto extends Partial<CreateBannerDto> {}
