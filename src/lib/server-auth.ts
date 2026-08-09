import "server-only";

import axios from "axios";
import { cookies } from "next/headers";
import { apiClient, unwrapNestResponse } from "@/lib/api-client";

type RefreshResponse = {
  token: string;
  refreshToken: string;
  tokenExpires: number;
};

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

async function refreshServerSession(): Promise<string> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;
  if (!refreshToken) throw new Error("AUTH_REQUIRED");

  try {
    const response = await apiClient.post("/auth/refresh", { refreshToken });
    const result = unwrapNestResponse<RefreshResponse>(response.data);
    cookieStore.set("token", result.token, {
      ...cookieOptions,
      expires: new Date(result.tokenExpires),
    });
    cookieStore.set("refreshToken", result.refreshToken, cookieOptions);
    return result.token;
  } catch (error) {
    cookieStore.delete("token");
    cookieStore.delete("refreshToken");
    throw error;
  }
}

export async function withServerAuth<T>(
  request: (accessToken: string) => Promise<T>,
): Promise<T> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("token")?.value;

  if (!accessToken) accessToken = await refreshServerSession();

  try {
    return await request(accessToken);
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
    const refreshedToken = await refreshServerSession();
    return request(refreshedToken);
  }
}
