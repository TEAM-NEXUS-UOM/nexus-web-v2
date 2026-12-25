import { apiRequest } from "../../../shared/services/api";

import type {
    Employee,
    EmployeeRole,
    AgencyOption,
    WarehouseOption,
    CreateEmployeeRequest,
    UpdateEmployeeRequest,
} from "../types/employee.types";

const AGENCY_MANAGERS_ENDPOINT = "/api/manufacturer/agency-managers";
const WAREHOUSE_USERS_ENDPOINT = "/api/manufacturer/warehouse-users";
const AGENCIES_ENDPOINT = "/api/manufacturer/agencies/active";
const WAREHOUSES_ENDPOINT = "/api/manufacturer/warehouses";

interface AgencyManagerResponse {
    userId: string;
    fullName: string;
    email: string;
    contactNumber: string;
    nic: string;
    role: "AGENCY_MANAGER";
    accountStatus: Employee["accountStatus"];
    agencyId: string;
    agencyName: string | null;
    lastLoginAt: string | null;
    createdAt: string;
    updatedAt: string;
    deactivatedAt: string | null;
    mustChangePassword: boolean;
}

interface WarehouseUserResponse {
    userId: string;
    fullName: string;
    email: string;
    contactNumber: string;
    nic: string;
    role: "WAREHOUSE_ADMIN" | "WAREHOUSE_SUPERVISOR";
    accountStatus: Employee["accountStatus"];
    warehouseId: string;
    warehouseName: string | null;
    lastLoginAt: string | null;
    createdAt: string;
    updatedAt: string;
    deactivatedAt: string | null;
    mustChangePassword: boolean;
}

function mapAgencyManager(user: AgencyManagerResponse): Employee {
    return {
        ...user,
        agencyId: user.agencyId,
        agencyName: user.agencyName,
    };
}

function mapWarehouseUser(user: WarehouseUserResponse): Employee {
    return {
        ...user,
        warehouseId: user.warehouseId,
        warehouseName: user.warehouseName,
    };
}

export async function getEmployees(): Promise<Employee[]> {
    const [agencyManagers, warehouseUsers] = await Promise.all([
        apiRequest<AgencyManagerResponse[]>(AGENCY_MANAGERS_ENDPOINT),
        apiRequest<WarehouseUserResponse[]>(WAREHOUSE_USERS_ENDPOINT),
    ]);

    return [
        ...agencyManagers.map(mapAgencyManager),
        ...warehouseUsers.map(mapWarehouseUser),
    ].sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function getEmployeeLookups(): Promise<{
    agencies: AgencyOption[];
    warehouses: WarehouseOption[];
}> {
    const [agencies, warehouses] = await Promise.all([
        apiRequest<AgencyOption[]>(AGENCIES_ENDPOINT),
        apiRequest<WarehouseOption[]>(WAREHOUSES_ENDPOINT),
    ]);

    return { agencies, warehouses };
}

export async function createEmployee(
    request: CreateEmployeeRequest,
): Promise<void> {
    if (request.role === "AGENCY_MANAGER") {
        await apiRequest<AgencyManagerResponse>(
            AGENCY_MANAGERS_ENDPOINT,
            {
                method: "POST",
                body: JSON.stringify({
                    fullName: request.fullName,
                    email: request.email,
                    contactNumber: request.contactNumber,
                    nic: request.nic,
                    password: request.password,
                    agencyId: request.agencyId,
                }),
            },
        );
        return;
    }

    await apiRequest<WarehouseUserResponse>(
        WAREHOUSE_USERS_ENDPOINT,
        {
            method: "POST",
            body: JSON.stringify({
                fullName: request.fullName,
                email: request.email,
                contactNumber: request.contactNumber,
                nic: request.nic,
                password: request.password,
                role: request.role,
                warehouseId: request.warehouseId,
            }),
        },
    );
}

export async function updateEmployee(
    userId: string,
    role: EmployeeRole,
    request: UpdateEmployeeRequest,
): Promise<void> {
    if (role === "AGENCY_MANAGER") {
        await apiRequest<AgencyManagerResponse>(
            `${AGENCY_MANAGERS_ENDPOINT}/${userId}`,
            {
                method: "PUT",
                body: JSON.stringify({
                    fullName: request.fullName,
                    email: request.email,
                    contactNumber: request.contactNumber,
                    agencyId: request.agencyId,
                }),
            },
        );
        return;
    }

    await apiRequest<WarehouseUserResponse>(
        `${WAREHOUSE_USERS_ENDPOINT}/${userId}`,
        {
            method: "PUT",
            body: JSON.stringify({
                fullName: request.fullName,
                email: request.email,
                contactNumber: request.contactNumber,
                warehouseId: request.warehouseId,
            }),
        },
    );
}

function getEmployeeEndpoint(role: EmployeeRole): string {
    return role === "AGENCY_MANAGER"
        ? AGENCY_MANAGERS_ENDPOINT
        : WAREHOUSE_USERS_ENDPOINT;
}

export async function deactivateEmployee(
    userId: string,
    role: EmployeeRole,
): Promise<void> {
    await apiRequest<void>(
        `${getEmployeeEndpoint(role)}/${userId}/deactivate`,
        { method: "PATCH" },
    );
}

export async function reactivateEmployee(
    userId: string,
    role: EmployeeRole,
): Promise<void> {
    await apiRequest<void>(
        `${getEmployeeEndpoint(role)}/${userId}/reactivate`,
        { method: "PATCH" },
    );
}

export async function unlockEmployee(
    userId: string,
    role: EmployeeRole,
): Promise<void> {
    await apiRequest<void>(
        `${getEmployeeEndpoint(role)}/${userId}/unlock`,
        { method: "PATCH" },
    );
}