"use client"

import { useQuery } from "@tanstack/react-query"
import { getBookingInitAction } from "../actions/booking.actions"
import type { BookingInitResponse } from "../services/bookingService"

// ─────────────────────────────────────────────────────────────
// REACT QUERY KEYS
// ─────────────────────────────────────────────────────────────
export const bookingQueryKeys = {
  init: (flow?: string, branchId?: string, specialtyId?: string) =>
    ["booking", "init", flow || "all", branchId || "", specialtyId || ""] as const,
  slots: (branchId?: string, date?: string, specialtyId?: string, doctorId?: string, servicePackageId?: string, bookingMethodCode?: string) =>
    ["booking", "slots", branchId || "", date || "", specialtyId || "", doctorId || "", servicePackageId || "", bookingMethodCode || ""] as const,
}

// ─────────────────────────────────────────────────────────────
// BFF / FACADE BOOKING QUERY (Single Source of Truth)
// ─────────────────────────────────────────────────────────────

/**
 * Khởi tạo toàn bộ dữ liệu theo luồng (doctor | specialty | health-package | facility)
 */
export function useBookingInitQuery(
  params: { flow?: string; branchId?: string; specialtyId?: string } = {},
  enabled = true,
) {
  return useQuery<BookingInitResponse>({
    queryKey: bookingQueryKeys.init(params.flow, params.branchId, params.specialtyId),
    queryFn: async () => {
      const res = await getBookingInitAction(params)
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

// ─────────────────────────────────────────────────────────────
// RE-EXPORT DOMAIN HOOKS
// ─────────────────────────────────────────────────────────────
export { useBookingSelection } from "./useBookingSelection"
export { useBookingSchedule } from "./useBookingSchedule"
