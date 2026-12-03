import {
  type Id,
  type Address,
  type ContactInfo,
  type AuditFields,
  type AccountStatus,
} from "./common";

export type AgencyAdminRole = "AGENCY_MANAGER";

export interface AgencyAdmin extends Address, ContactInfo, AuditFields {
  userId: Id;
  agencyId: Id;
  fullName: string;
  accountStatus: AccountStatus;
  role: AgencyAdminRole;
  nic: string;
  lastLoginAt: string;
}
