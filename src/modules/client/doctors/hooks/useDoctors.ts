import { useQuery } from "@tanstack/react-query";
import { doctorService } from "../services/doctor.service";
import type { DoctorFilters } from "../models/doctor.model";

export const doctorKeys = {
  all: ["doctors"] as const,
  list: (filters: DoctorFilters) => ["doctors", "list", filters] as const,
  detail: (id: string | number) => ["doctors", "detail", id] as const,
};

const queryOptions = { staleTime: 5 * 60_000, retry: 1 };

export const useDoctors = (filters: DoctorFilters = {}) =>
  useQuery({
    queryKey: doctorKeys.list(filters),
    queryFn: () => doctorService.getDoctors(filters),
    ...queryOptions,
  });

export const useDoctorDetail = (id: string | number) =>
  useQuery({
    queryKey: doctorKeys.detail(id),
    queryFn: () => doctorService.getDoctorById(id),
    enabled: Boolean(id),
    ...queryOptions,
  });

export { useDoctors as useDoctorsQuery };
