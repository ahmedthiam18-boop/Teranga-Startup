import { queryOptions } from "@tanstack/react-query";
import {
  getPublishedOpportunity,
  listPublishedOpportunities,
} from "./public-opportunities.functions";
import type { PublicSearch } from "./public-opportunities";

export const publicListOptions = (filters: PublicSearch) =>
  queryOptions({
    queryKey: ["public-opportunities", filters],
    queryFn: () => listPublishedOpportunities({ data: filters }),
    staleTime: 30_000,
  });
export const publicDetailOptions = (id: string) =>
  queryOptions({
    queryKey: ["public-opportunity", id],
    queryFn: () => getPublishedOpportunity({ data: { id } }),
    staleTime: 30_000,
  });
