import { type Id } from "../types/common";
import { apiRequest } from "./api";
import type {
  AgencyAllocationResponse,
  AllocationReviewResponse,
  ReviewAllocationRequest,
} from "../../api/types";

const ALLOCATIONS_ENDPOINT = "/api/agency/allocations";

/** Allocations sent to the signed-in agency manager's agency. */
export async function getDispatchAllocations(): Promise<
  AgencyAllocationResponse[]
> {
  return apiRequest<AgencyAllocationResponse[]>(ALLOCATIONS_ENDPOINT);
}

export async function getDispatchAllocationById(
  id: Id,
): Promise<AgencyAllocationResponse | undefined> {
  const allocations = await getDispatchAllocations();
  return allocations.find((a) => a.dispatchAllocationId === id);
}

/** Accepts or rejects an allocation. */
export async function reviewDispatchAllocation(
  id: Id,
  review: ReviewAllocationRequest,
): Promise<AllocationReviewResponse> {
  return apiRequest<AllocationReviewResponse>(
    `${ALLOCATIONS_ENDPOINT}/${id}/review`,
    { method: "POST", body: JSON.stringify(review) },
  );
}
