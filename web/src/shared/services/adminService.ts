
import type { AccountStatus } from "../types/common";
import type { ManufacturerAdmin } from "../types/manufacturerAdmin.types";
import { mockManufacturerAdmins } from "../mock/manufacturerAdmins";

// Temporary mock data source
let admins: ManufacturerAdmin[] = [...mockManufacturerAdmins];

// Input required to create a Manufacturer Admin
export type CreateManufacturerAdminInput = {
  fullName: string;
  email: string;
  phone: string;
  nic: string;
  line1: string;
  city: string;
  district: string;
};

// Fields allowed to update
export type UpdateManufacturerAdminInput = {
  fullName: string;
  email: string;
  phone: string;
};

// Get all Manufacturer Admins
export async function getAllManufacturerAdmins(): Promise<ManufacturerAdmin[]> {
  return [...admins];
}

// Get one Manufacturer Admin by ID
export async function getManufacturerAdminById(
  userId: string
): Promise<ManufacturerAdmin | undefined> {
  return admins.find((admin) => admin.userId === userId);
}

// Get Manufacturer Admins by status
export async function getManufacturerAdminsByStatus(
  status: AccountStatus
): Promise<ManufacturerAdmin[]> {
  return admins.filter((admin) => admin.accountStatus === status);
}

// Add a Manufacturer Admin
export async function addManufacturerAdmin(
  input: CreateManufacturerAdminInput
): Promise<ManufacturerAdmin> {
  const now = new Date().toISOString();

  const newAdmin: ManufacturerAdmin = {
    ...input,
    userId: crypto.randomUUID(),
    nic: input.nic || null,
    role: "MANUFACTURING_ADMIN",
    accountStatus: "ACTIVE",
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  };

  admins = [...admins, newAdmin];

  return newAdmin;
}

// Update a Manufacturer Admin
export async function updateManufacturerAdmin(
  userId: string,
  input: UpdateManufacturerAdminInput
): Promise<ManufacturerAdmin> {
  const index = admins.findIndex((admin) => admin.userId === userId);

  if (index === -1) {
    throw new Error("Manufacturer Admin not found");
  }

  const updatedAdmin: ManufacturerAdmin = {
    ...admins[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };

  admins = admins.map((admin) =>
    admin.userId === userId ? updatedAdmin : admin
  );

  return updatedAdmin;
}

// Delete a Manufacturer Admin
export async function deleteManufacturerAdmin(
  userId: string
): Promise<void> {
  const exists = admins.some((admin) => admin.userId === userId);

  if (!exists) {
    throw new Error("Manufacturer Admin not found");
  }

  admins = admins.filter((admin) => admin.userId !== userId);
}
