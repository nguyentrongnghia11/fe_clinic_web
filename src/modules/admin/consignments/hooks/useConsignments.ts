import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getConsignments,
  updateConsignment,
  deleteConsignment,
} from "../services/consignment.service";
import { ConsignmentStatus, UpdateConsignmentDto } from "../models/consignment.model";

const PAGE_SIZE = 10;

export const useConsignments = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ConsignmentStatus | "">("");
  const [search, setSearch] = useState("");

  const consignmentsQuery = useQuery({
    queryKey: ["consignments", page, status, search],
    queryFn: () => getConsignments({ page, limit: PAGE_SIZE, status, search }),
    staleTime: 1000 * 60,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateConsignmentDto }) =>
      updateConsignment(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consignments"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteConsignment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consignments"] });
    },
  });

  return {
    consignmentsQuery,
    updateMutation,
    deleteMutation,
    page,
    setPage,
    status,
    setStatus,
    search,
    setSearch,
    pageSize: PAGE_SIZE,
  };
};
