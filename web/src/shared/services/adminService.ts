import { apiRequest } from "./api";
import type { AccountStatus } from "../types/common";
import type { ManufacturerAdmin } from "../types/manufacturerAdmin.types";

type BackendAdmin = {
  userId: string;
  fullName: string;
  email: string;
  contactNumber: string | null;
  nic: string | null;
  role: "MANUFACTURING_ADMIN";
  accountStatus: AccountStatus;
  lastLoginAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deactivatedAt: string | null;
};

export type CreateManufacturerAdminInput = {
  fullName: string;
  email: string;
  phone: string;
  nic: string;
  password: string;
};

export type UpdateManufacturerAdminInput = {
  fullName: string;
  email: string;
  phone: string;
};

function mapAdmin(admin: BackendAdmin): ManufacturerAdmin {
  return {
    userId: admin.userId,
    fullName: admin.fullName,
    email: admin.email,
    phone: admin.contactNumber ?? "",
    nic: admin.nic,
    role: admin.role,
    accountStatus: admin.accountStatus,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt ?? "",
    updatedAt: admin.updatedAt ?? "",
  };
}

export async function getAllManufacturerAdmins(): Promise<ManufacturerAdmin[]> {
  const data = await apiRequest<BackendAdmin[]>("/api/admin/users");
  return data.map(mapAdmin);
}

export async function getManufacturerAdminById(
  userId: string
): Promise<ManufacturerAdmin> {
  const data = await apiRequest<BackendAdmin>(`/api/admin/users/${userId}`);
  return mapAdmin(data);
}

export async function getManufacturerAdminsByStatus(
  status: AccountStatus
): Promise<ManufacturerAdmin[]> {
  const admins = await getAllManufacturerAdmins();
  return admins.filter((admin) => admin.accountStatus === status);
}

export async function addManufacturerAdmin(
  input: CreateManufacturerAdminInput
): Promise<ManufacturerAdmin> {
  const data = await apiRequest<BackendAdmin>("/api/admin/users", {
    method: "POST",
    body: JSON.stringify({
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      contactNumber: input.phone.trim(),
      nic: input.nic.trim() || null,
      password: input.password,
    }),
  });

  return mapAdmin(data);
}

export async function updateManufacturerAdmin(
  userId: string,
  input: UpdateManufacturerAdminInput
): Promise<ManufacturerAdmin> {
  const data = await apiRequest<BackendAdmin>(`/api/admin/users/${userId}`, {
    method: "PUT",
    body: JSON.stringify({
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      contactNumber: input.phone.trim(),
    }),
  });

  return mapAdmin(data);
}

export async function deleteManufacturerAdmin(
  userId: string
): Promise<ManufacturerAdmin> {
  const data = await apiRequest<BackendAdmin>(
    `/api/admin/users/${userId}/deactivate`,
    { method: "PATCH" }
  );

  return mapAdmin(data);
}

export async function reactivateManufacturerAdmin(
  userId: string
): Promise<ManufacturerAdmin> {
  const data = await apiRequest<BackendAdmin>(
    `/api/admin/users/${userId}/reactivate`,
    { method: "PATCH" }
  );

  return mapAdmin(data);
}

export async function unlockManufacturerAdmin(
  userId: string
): Promise<void> {
  await apiRequest(`/api/admin/users/${userId}/unlock`, {
    method: "PATCH",
  });
}
