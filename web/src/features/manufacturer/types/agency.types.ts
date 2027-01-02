
export interface Agency {
    agencyId: string;
    agencyCode: string;
    agencyName: string;
    email: string | null;
    contactNumber: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    active: boolean;
    createdAt: string | null;
    updatedAt: string | null;
    createdBy: string | null;
    deactivatedAt: string | null;
    deactivatedBy: string | null;
}

export interface AgencyFormData {
    agencyCode: string;
    agencyName: string;
    email: string;
    contactNumber: string;
    address: string;
    latitude: string;
    longitude: string;
}

export interface AgencyRequest {
    agencyCode: string;
    agencyName: string;
    email: string | null;
    contactNumber: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
}
