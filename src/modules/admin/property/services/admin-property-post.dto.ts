import {
  PropertyStatus,
  PostVisibility,
  TransactionType,
  PropertyType,
  HouseDirection,
  LegalStatus,
} from "@/modules/client/property/models/property.model";

export type CreatePropertyPostPayload = {
  slug: string;
  title: string;
  price: number;
  area: number;
  address: string;
  ward: string;
  district: string;
  city: string;
  description?: string;

  /** Album hình ảnh dưới dạng danh sách URL */
  albumUrls?: string[];

  propertyStatus: PropertyStatus;
  visibility: PostVisibility;

  // Các trường khớp bộ lọc trang public
  transactionType?: TransactionType;
  propertyType?: PropertyType;
  direction?: HouseDirection;
  legalStatus?: LegalStatus;
};
