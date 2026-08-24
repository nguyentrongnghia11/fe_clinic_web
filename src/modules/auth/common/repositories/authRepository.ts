"use client";

import { apiClient, unwrapNestResponse } from "@/lib/api-client";

export type UserRole = "admin" | "branch_manager" | "doctor" | "pharmacist" | "cashier" | "receptionist" | "patient";

export interface LoginParams {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  role: UserRole;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// 📥 Hàm xử lý đăng nhập
export const login = async ({
  email,
  password,
}: LoginParams): Promise<LoginResponse> => {
  try {
    const response = await apiClient.post<LoginResponse>(
      "/auth/login",
      {
        email,
        password,
      }
    );
    return unwrapNestResponse(response.data);
  } catch (error: any) {
    const message = error.response?.data?.message || "Đăng nhập thất bại, vui lòng kiểm tra lại thông tin.";
    alert(`Lỗi đăng nhập: ${Array.isArray(message) ? message.join("; ") : message}`);
    throw error;
  }
};

// 📥 Hàm xử lý đăng ký người dùng
export const register = async (
  email: string,
  password: string,
  role: UserRole = "patient"
) => {
  try {
    const response = await apiClient.post("/auth/register", {
      email,
      password,
      role,
    });
    return unwrapNestResponse(response.data);
  } catch (error: any) {
    const message = error.response?.data?.message || "Đăng ký thất bại, vui lòng kiểm tra lại thông tin.";
    alert(`Lỗi đăng ký: ${Array.isArray(message) ? message.join("; ") : message}`);
    throw error;
  }
};

// 🆕 Hàm xử lý đăng xuất người dùng
export const logout = () => {
  window.location.href = "/";
};
