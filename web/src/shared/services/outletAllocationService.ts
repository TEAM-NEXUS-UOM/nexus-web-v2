// Outlet allocations: which products and quantities go to which outlet on the next trip.
// The backend has no table for these yet, so they are kept as drafts in this browser.
// Outlets, products and stock are real backend data; a trip made from drafts is saved
// in the backend through tripService.createDeliveryTrip.
import { type Id } from "../types/common";
import { type OutletAllocation } from "../types/outletAllocation.types";
import { type RetailOutlet } from "../types/retailOutlet.types";
import {
  type AllocationDetail,
  type AllocationLine,
} from "../types/tripPlanning.types";
import type { OutletSummaryResponse } from "../../api/types";
import { apiRequest } from "./api";
import { getAgencyStock, toProduct } from "./agencyStockService";

const OUTLETS_ENDPOINT = "/api/agency/outlets";
const DRAFTS_STORAGE_KEY = "nexus.agency.allocationDrafts";

/** One product and quantity in a draft. */
export interface DraftLine {
  productId: Id;
  quantity: number;
}

/** A stored draft: the allocation plus its lines. */
export interface OutletAllocationDraft extends OutletAllocation {
  lines: DraftLine[];
}

export interface NewOutletAllocation {
  agencyId: Id;
  outletId: Id;
  lines: DraftLine[];
}

// ---------- draft storage ----------

function loadDrafts(): OutletAllocationDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as OutletAllocationDraft[]) : [];
  } catch {
    return [];
  }
}

function saveDrafts(drafts: OutletAllocationDraft[]): void {
  localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
}

// ---------- outlets ----------

/** Maps a backend outlet to the shape the agency screens use. */
function toRetailOutlet(o: OutletSummaryResponse): RetailOutlet {
  return {
    outletId: o.outletId ?? "",
    agencyId: "",
    outletCode: o.outletCode ?? "",
    name: o.outletName ?? "",
    outletType: "GROCERY",
    ownerName: "",
    latitude: o.latitude ?? 0,
    longitude: o.longitude ?? 0,
    status: o.active === false ? "Inactive" : "Active",
    phone: o.contactNumber ?? "",
    email: null,
    line1: o.address ?? "",
    city: o.areaName ?? "",
    district: "",
    createdAt: "",
    updatedAt: "",
  };
}

/** Open outlets in the signed-in manager's agency areas. */
export async function getAgencyOutlets(): Promise<RetailOutlet[]> {
  const outlets = await apiRequest<OutletSummaryResponse[]>(
    `${OUTLETS_ENDPOINT}?activeOnly=true`,
  );
  return outlets.map(toRetailOutlet);
}

// ---------- allocations ----------

export async function getOutletAllocationsByAgencyId(
  agencyId: Id,
): Promise<OutletAllocation[]> {
  return loadDrafts().filter((a) => a.agencyId === agencyId);
}

/** Drafts by id, in the order given. Unknown ids are skipped. */
export function getAllocationDrafts(ids: Id[]): OutletAllocationDraft[] {
  const drafts = loadDrafts();
  return ids.flatMap((id) => drafts.filter((d) => d.outletAllocationId === id));
}

/** Ready drafts with their outlet and products, for Inventory and Create trip. */
export async function getReadyAllocationDetails(
  agencyId: Id,
): Promise<AllocationDetail[]> {
  const ready = loadDrafts().filter(
    (d) => d.agencyId === agencyId && d.status === "READY",
  );
  if (ready.length === 0) return [];

  const [outlets, stock] = await Promise.all([
    getAgencyOutlets(),
    getAgencyStock(),
  ]);

  return ready
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
    .flatMap((draft) => {
      const outlet = outlets.find((o) => o.outletId === draft.outletId);
      if (!outlet) return [];

      const lines: AllocationLine[] = draft.lines.flatMap((line) => {
        const row = stock.find((s) => s.productId === line.productId);
        return row
          ? [{ product: toProduct(row), quantity: line.quantity }]
          : [];
      });

      return [
        {
          allocation: draft,
          outlet,
          lines,
          totalQty: lines.reduce((sum, l) => sum + l.quantity, 0),
          totalWeightKg: lines.reduce(
            (sum, l) => sum + (l.product.unitWeightKg ?? 0) * l.quantity,
            0,
          ),
        },
      ];
    });
}

/** Adds a ready draft for one outlet. Lines with no quantity are dropped. */
export async function addOutletAllocation(
  input: NewOutletAllocation,
): Promise<OutletAllocationDraft> {
  const lines = input.lines.filter((l) => l.quantity > 0);
  if (!input.outletId) throw new Error("Select an outlet.");
  if (lines.length === 0)
    throw new Error("Enter a quantity for at least one product.");

  const now = new Date().toISOString();
  const draft: OutletAllocationDraft = {
    outletAllocationId: crypto.randomUUID(),
    agencyId: input.agencyId,
    outletId: input.outletId,
    retailOrderId: "",
    tripId: null,
    status: "READY",
    lines,
    createdAt: now,
    updatedAt: now,
  };
  saveDrafts([...loadDrafts(), draft]);
  return draft;
}

export async function removeOutletAllocation(id: Id): Promise<void> {
  saveDrafts(loadDrafts().filter((d) => d.outletAllocationId !== id));
}

/** Marks drafts as used by a trip, so they leave the ready list. */
export function markAllocationsAssigned(ids: Id[], tripId: Id): void {
  const used = new Set(ids);
  const now = new Date().toISOString();
  saveDrafts(
    loadDrafts().map((d) =>
      used.has(d.outletAllocationId)
        ? { ...d, status: "ASSIGNED_TO_TRIP", tripId, updatedAt: now }
        : d,
    ),
  );
}

/** Every outlet in the manager's areas, closed ones too. */

export async function getAllAgencyOutlets(): Promise<RetailOutlet[]> {
  const outlets = await apiRequest<OutletSummaryResponse[]>(OUTLETS_ENDPOINT);
  return outlets.map(toRetailOutlet);
}
