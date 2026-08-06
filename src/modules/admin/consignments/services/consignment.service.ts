import {
  Consignment,
  ConsignmentListResponse,
  ConsignmentQuery,
  UpdateConsignmentDto,
} from "../models/consignment.model";

const BASE_API = process.env.NEXT_PUBLIC_API_URL!;
const CONSIGNMENT_API = `${BASE_API}/consignmentapi`;

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || "Lỗi từ máy chủ");
  }
  return response.json();
};

const authHeaders = (): HeadersInit => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const ConsignmentService = {
  getAll: async (query: ConsignmentQuery): Promise<ConsignmentListResponse> => {
    const params = new URLSearchParams({
      page: String(query.page),
      limit: String(query.limit),
    });
    if (query.status) params.set("status", query.status);
    if (query.search) params.set("search", query.search);

    const response = await fetch(`${CONSIGNMENT_API}?${params.toString()}`, {
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  getOne: async (id: string): Promise<Consignment> => {
    const response = await fetch(`${CONSIGNMENT_API}/${id}`, {
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  update: async (id: string, dto: UpdateConsignmentDto): Promise<Consignment> => {
    const response = await fetch(`${CONSIGNMENT_API}/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(dto),
    });
    return handleResponse(response);
  },

  delete: async (id: string): Promise<void> => {
    const response = await fetch(`${CONSIGNMENT_API}/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(response);
  },
};

export const getConsignments = ConsignmentService.getAll;
export const getConsignment = ConsignmentService.getOne;
export const updateConsignment = ConsignmentService.update;
export const deleteConsignment = ConsignmentService.delete;
