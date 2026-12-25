import type { AccountStatus } from "../../../shared/types/common";

export type EmployeeRole =
    | "AGENCY_MANAGER"
    | "WAREHOUSE_ADMIN"
    | "WAREHOUSE_SUPERVISOR";

export type EmployeeStatus = AccountStatus;

export interface Employee {
    userId: string;
    fullName: string;
    email: string;
    contactNumber: string;
    nic: string;
    role: EmployeeRole;
    accountStatus: EmployeeStatus;
    agencyId?: string | null;
    agencyName?: string | null;
    warehouseId?: string | null;
    warehouseName?: string | null;
    lastLoginAt?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    deactivatedAt?: string | null;
    mustChangePassword: boolean;
}

export interface AgencyOption {
    agencyId: string;
    agencyCode: string;
    agencyName: string;
}

export interface WarehouseOption {
    warehouseId: string;
    warehouseCode: string;
    warehouseName: string;
    address: string;
}

export interface CreateEmployeeRequest {
    fullName: string;
    email: string;
    contactNumber: string;
    nic: string;
    password: string;
    agencyId?: string;
    warehouseId?: string;
    role: EmployeeRole;
}

export interface UpdateEmployeeRequest {
    fullName: string;
    email: string;
    contactNumber: string;
    agencyId?: string;
    warehouseId?: string;
}