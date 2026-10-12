import { useQuery } from "@tanstack/react-query";
import { clinicService } from "../services/clinic.service";

export const clinicKeys = {
  branches: ["clinics", "branches"] as const,
  branchDetail: (id: string) => ["clinics", "branch", id] as const,
};

const queryOptions = { staleTime: 5 * 60_000, retry: 1 };

export const useBranches = () =>
  useQuery({
    queryKey: clinicKeys.branches,
    queryFn: clinicService.getBranches,
    ...queryOptions,
  });

export const useBranchDetail = (id: string) =>
  useQuery({
    queryKey: clinicKeys.branchDetail(id),
    queryFn: () => clinicService.getBranchById(id),
    enabled: Boolean(id),
    ...queryOptions,
  });

export { useBranches as useBranchesQuery };
