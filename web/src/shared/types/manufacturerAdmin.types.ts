import type {
  Id,
  AuditFields,
  ContactInfo,
  AccountStatus,
} from "./common";

export type ManufacturerAdminRole = "MANUFACTURING_ADMIN";

export interface ManufacturerAdmin extends AuditFields, ContactInfo {
  userId: Id;
  fullName: string;
  nic: string | null;
  role: ManufacturerAdminRole;
  accountStatus: AccountStatus;
  lastLoginAt: string | null;

  // Optional legacy mock fields.
  // These fields are not stored in the current backend AppUser entity.
  line1?: string;
  city?: string;
  district?: string;
}