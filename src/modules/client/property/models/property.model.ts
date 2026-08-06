export enum PropertyStatus {
  AVAILABLE = 'Có sẵn',
  SOLD = 'Đã bán',
  RENTED = 'Đã cho thuê',
  PENDING = 'Đang chờ',
}

export enum HouseDirection {
  BAC = 'Bắc',
  NAM = 'Nam',
  DONG = 'Đông',
  TAY = 'Tây',
  DONG_BAC = 'Đông Bắc',
  TAY_BAC = 'Tây Bắc',
  DONG_NAM = 'Đông Nam',
  TAY_NAM = 'Tây Nam'
}

export enum PropertyType {
  TOWNHOUSE = 'Nhà phố',
  LAND = 'Đất nền',
}

export enum LegalStatus {
  PINK_BOOK = 'Sổ hồng',
  RED_BOOK = 'Sổ đỏ',
  WAITING_FOR_BOOK = 'Đang chờ sổ',
  SALE_CONTRACT = 'Hợp đồng mua bán',
  DEPOSIT_CONTRACT = 'Hợp đồng đặt cọc',
  OTHER = 'Giấy tờ khác'
}

export enum PostApprovalStatus {
  PENDING = 'Đang chờ',
  APPROVED = 'Đã duyệt',
  REJECTED = 'Bị từ chối',
}

export enum PostVisibility {
  PUBLIC = 'Công khai',
  PRIVATE = 'Riêng tư',
  DRAFT = 'Bản nháp',
}

export enum TransactionType {
  SELL = 'Bán',
  RENT = 'Cho thuê',
}

export interface IPropertySEO {
  seoTitle?: string;
  metaDescription?: string;
  excerpt?: string;
  keywords?: string;
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
  canonicalUrl?: string;
  robotsMeta?: string;
}

export interface IPropertyPost {
  id?: string;
  _id?: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  priceUnit?: string;
  area: number;
  address?: string;
  author: string | { id: string; email: string; name: string; phone: string; };
  thumbnailUrl?: string;
  albumUrls?: string[];
  propertyStatus: PropertyStatus;
  visibility: PostVisibility;
  approvalStatus?: PostApprovalStatus;
  rejectionReason?: string;
  ward?: string;
  district?: string;
  city?: string;
  location?: {
    type: {
      type: string;
      coordinates: number[];
    };
  };
  iframe?: string;
  amenities?: string[];
  direction?: string;
  numberOfBedrooms?: number;
  numberOfBathrooms?: number;
  numberOfFloors?: number;
  yearBuilt?: number;
  propertyType?: PropertyType;
  legalStatus?: LegalStatus;
  projectName?: string;
  contactPhone?: string;
  contactName?: string;
  views?: number;
  isHighlight?: boolean;
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
  frontageWidth?: number;
  roadWidth?: number;
  interior?: string;
  orientation?: string;
  certificateNumber?: string;
  certificateDate?: string;
  certificateAuthority?: string;
  transactionType?: TransactionType;
  seo?: IPropertySEO;
  scheduledAt?: string;
}

export interface IPropertyPostCreate {
  slug: string;
  title: string;
  price: number;
  area: number;
  description: string;
  propertyStatus: PropertyStatus;
  visibility: PostVisibility;
  thumbnailUrl: string;
  albumUrls: string[];
  direction: HouseDirection | "";
  numberOfBedrooms: number;
  numberOfBathrooms: number;
  amenities: string[];
  address: string;
  ward: string;
  district: string;
  city: string;
  iframe?: string;
  location?: {
    type: {
      type: string;
      coordinates: number[];
    };
  };
  numberOfFloors?: number;
  yearBuilt?: number;
  frontageWidth?: number;
  roadWidth?: number;
  transactionType?: TransactionType;
  propertyType?: PropertyType;
  legalStatus?: LegalStatus;
  projectName?: string;
  contactPhone?: string;
  contactName?: string;
  seo?: IPropertySEO;
  scheduledAt?: string;
}

export type IPropertyPostUpdate = Partial<IPropertyPostCreate>;