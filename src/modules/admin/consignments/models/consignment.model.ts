export type ConsignmentDemand = "can-ban" | "can-mua" | "cho-thue" | "can-thue";
export type ConsignmentStatus = "new" | "processing" | "done";

export interface Consignment {
  _id: string;
  fullName: string;
  phone: string;
  email: string;
  demand: ConsignmentDemand;
  propertyType: string;
  price?: number;
  frontage?: number;
  direction?: string;
  floors?: number;
  rooms?: number;
  address: string;
  content?: string;
  status: ConsignmentStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsignmentListResponse {
  items: Consignment[];
  total: number;
  page: number;
  limit: number;
}

export interface UpdateConsignmentDto {
  status?: ConsignmentStatus;
  note?: string;
}

export interface ConsignmentQuery {
  page: number;
  limit: number;
  status?: ConsignmentStatus | "";
  search?: string;
}

export const DEMAND_LABELS: Record<ConsignmentDemand, string> = {
  "can-ban": "Cần bán",
  "can-mua": "Cần mua",
  "cho-thue": "Cho thuê",
  "can-thue": "Cần thuê",
};

export const STATUS_LABELS: Record<ConsignmentStatus, string> = {
  new: "Mới",
  processing: "Đang xử lý",
  done: "Hoàn thành",
};

export const STATUS_STYLES: Record<ConsignmentStatus, string> = {
  new: "bg-green-50 text-green-600",
  processing: "bg-amber-50 text-amber-600",
  done: "bg-green-50 text-green-600",
};
