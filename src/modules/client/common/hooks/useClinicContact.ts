"use client";

import { useNavigationQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";

export function useClinicContact() {
  const query = useNavigationQuery();
  const selectedBranchId = useDirectoryStore(state => state.selectedBranchId);
  const branches = (query.data?.branches ?? []).filter(branch => branch.isActive !== false);
  const branch = branches.find(item => item.id === selectedBranchId) ?? branches[0];
  const phone = branch?.phoneNumber?.trim();
  const email = branch?.email?.trim();
  return {
    branch,
    phone,
    email,
    phoneHref: phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : undefined,
    emailHref: email ? `mailto:${email}` : undefined,
    isLoading: query.isLoading,
  };
}
