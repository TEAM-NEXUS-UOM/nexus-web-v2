// Demo profile photos for the signed-in user, by role, until users can upload their own.
import type { Role } from "../../types/auth.types";
import agencyManagerPhoto from "../../assests/people/agency-manager.jpg";
import manufacturerAdminPhoto from "../../assests/people/manufacturer-admin.jpg";
import warehouseAdminPhoto from "../../assests/people/warehouse-admin.jpg";

const ROLE_PHOTOS: Partial<Record<Role, string>> = {
  AGENCY_MANAGER: agencyManagerPhoto,
  MANUFACTURING_ADMIN: manufacturerAdminPhoto,
  WAREHOUSE_ADMIN: warehouseAdminPhoto,
};

/** The photo for a role, or null so the avatar shows its placeholder face. */
export function rolePhoto(role: Role | undefined): string | null {
  return role ? (ROLE_PHOTOS[role] ?? null) : null;
}
