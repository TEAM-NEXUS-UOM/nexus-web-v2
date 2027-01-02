
import { apiRequest } from "../../../shared/services/api";

import type {
    Agency,
    AgencyRequest,
} from "../types/agency.types";

const AGENCIES_ENDPOINT = "/api/manufacturer/agencies";

export async function getAgencies(): Promise<Agency[]> {
    return apiRequest<Agency[]>(AGENCIES_ENDPOINT);
}

export async function getAgencyById(
    agencyId: string,
): Promise<Agency> {
    return apiRequest<Agency>(`${AGENCIES_ENDPOINT}/${agencyId}`);
}

export async function createAgency(
    request: AgencyRequest,
): Promise<Agency> {
    return apiRequest<Agency>(AGENCIES_ENDPOINT, {
        method: "POST",
        body: JSON.stringify(request),
    });
}

export async function updateAgency(
    agencyId: string,
    request: AgencyRequest,
): Promise<Agency> {
    return apiRequest<Agency>(`${AGENCIES_ENDPOINT}/${agencyId}`, {
        method: "PUT",
        body: JSON.stringify(request),
    });
}

export async function deactivateAgency(
    agencyId: string,
): Promise<Agency> {
    return apiRequest<Agency>(
        `${AGENCIES_ENDPOINT}/${agencyId}/deactivate`,
        { method: "PATCH" },
    );
}

export async function reactivateAgency(
    agencyId: string,
): Promise<Agency> {
    return apiRequest<Agency>(
        `${AGENCIES_ENDPOINT}/${agencyId}/reactivate`,
        { method: "PATCH" },
    );
}
