
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../shared/components/auth/useAuth";
import { LOGIN_PATH } from "../../../shared/services/authService";
import {
  getAllManufacturerAdmins,
  addManufacturerAdmin,
  updateManufacturerAdmin,
  deleteManufacturerAdmin,
  unlockManufacturerAdmin,
  reactivateManufacturerAdmin,
} from "../../../shared/services/adminService";
import type { ManufacturerAdmin } from "../../../shared/types/manufacturerAdmin.types";
import type { AccountStatus } from "../../../shared/types/common";

type AdminForm = {
  fullName: string;
  email: string;
  phone: string;
  nic: string;
  password: string;
};

const emptyForm: AdminForm = {
  fullName: "",
  email: "",
  phone: "",
  nic: "",
  password: "",
};

function AdminList() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [admins, setAdmins] = useState<ManufacturerAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | AccountStatus>("ALL");

  const [modal, setModal] = useState<"ADD" | "EDIT" | "VIEW" | null>(null);
  const [selectedAdmin, setSelectedAdmin] = useState<ManufacturerAdmin | null>(null);
  const [form, setForm] = useState<AdminForm>(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [undoAdminId, setUndoAdminId] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Load administrator accounts when the page mounts.
  useEffect(() => {
    let cancelled = false;

    const fetchAdmins = async () => {
      try {
        const result = await getAllManufacturerAdmins();

        if (!cancelled) {
          setAdmins(result);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load accounts."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchAdmins();

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => ({
    total: admins.length,
    active: admins.filter((item) => item.accountStatus === "ACTIVE").length,
    inactive: admins.filter((item) => item.accountStatus === "INACTIVE").length,
    locked: admins.filter((item) => item.accountStatus === "LOCKED").length,
  }), [admins]);

  const filteredAdmins = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return admins.filter((admin) => {
      const matchesSearch =
        admin.fullName.toLowerCase().includes(query) ||
        (admin.email ?? "").toLowerCase().includes(query) ||
        admin.phone.toLowerCase().includes(query);

      const matchesStatus =
        selectedStatus === "ALL" ||
        admin.accountStatus === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [admins, searchTerm, selectedStatus]);

  const closeModal = () => {
    setModal(null);
    setSelectedAdmin(null);
    setForm(emptyForm);
  };

  const openAddModal = () => {
    setError("");
    setSelectedAdmin(null);
    setForm(emptyForm);
    setModal("ADD");
  };

  const openEditModal = (admin: ManufacturerAdmin) => {
    setError("");
    setSelectedAdmin(admin);
    setForm({
      fullName: admin.fullName,
      email: admin.email ?? "",
      phone: admin.phone,
      nic: admin.nic ?? "",
      password: "",
    });
    setModal("EDIT");
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Full name, email and phone are required.");
      return;
    }

    if (modal === "ADD" && form.password.length < 8) {
      setError("Initial password must contain at least 8 characters.");
      return;
    }

    try {
      setSaving(true);

      if (modal === "ADD") {
        const created = await addManufacturerAdmin(form);
        setAdmins((current) => [created, ...current]);
        setSuccess("Manufacturer Admin account created successfully.");
      }

      if (modal === "EDIT" && selectedAdmin) {
        const updated = await updateManufacturerAdmin(selectedAdmin.userId, {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
        });

        setAdmins((current) =>
          current.map((item) =>
            item.userId === updated.userId ? updated : item
          )
        );

        setSuccess("Administrator details updated successfully.");
      }

      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save account.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (admin: ManufacturerAdmin) => {
    if (!window.confirm(
      `Deactivate ${admin.fullName}'s account? They will no longer be able to sign in.`
    )) return;

    setError("");
    setSuccess("");
    setActionLoadingId(admin.userId);

    try {
      const updated = await deleteManufacturerAdmin(admin.userId);

      setAdmins((current) =>
        current.map((item) =>
          item.userId === updated.userId ? updated : item
        )
      );

      setUndoAdminId(updated.userId);
      setSuccess(`${admin.fullName}'s account was deactivated. You can undo this action.`);
      if (selectedAdmin?.userId === admin.userId) closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to deactivate account.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReactivate = async (admin: ManufacturerAdmin) => {
    if (!window.confirm(`Reactivate ${admin.fullName}'s account?`)) return;

    setError("");
    setSuccess("");
    setActionLoadingId(admin.userId);

    try {
      const updated = await reactivateManufacturerAdmin(admin.userId);

      setAdmins((current) =>
        current.map((item) =>
          item.userId === updated.userId ? updated : item
        )
      );

      setUndoAdminId(null);
      setSuccess(`${admin.fullName}'s account has been reactivated.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reactivate account.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUndo = async () => {
    if (!undoAdminId) return;

    const admin = admins.find((item) => item.userId === undoAdminId);
    if (!admin) return;

    setError("");
    setActionLoadingId(undoAdminId);

    try {
      const updated = await reactivateManufacturerAdmin(undoAdminId);

      setAdmins((current) =>
        current.map((item) =>
          item.userId === updated.userId ? updated : item
        )
      );

      setUndoAdminId(null);
      setSuccess(`${admin.fullName}'s account has been reactivated.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to undo deactivation.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUnlock = async (admin: ManufacturerAdmin) => {
    if (!window.confirm(`Unlock ${admin.fullName}'s account?`)) return;

    setError("");
    setActionLoadingId(admin.userId);

    try {
      await unlockManufacturerAdmin(admin.userId);

      setAdmins((current) =>
        current.map((item) =>
          item.userId === admin.userId
            ? { ...item, accountStatus: "ACTIVE" }
            : item
        )
      );

      setSuccess("Account unlocked successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to unlock account.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate(LOGIN_PATH, { replace: true });
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const statusClass = (status: AccountStatus) => {
    switch (status) {
      case "ACTIVE":
        return "bg-emerald-50 text-emerald-700";
      case "INACTIVE":
        return "bg-slate-100 text-slate-600";
      case "LOCKED":
        return "bg-red-50 text-red-700";
    }
  };

  return (
    <div className="min-h-screen bg-[#edf3fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#2858a8]">
              NEXUS / SUPER ADMIN
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Administrator Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage Manufacturer Administrator accounts.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Logout
            </button>
            <button
              onClick={openAddModal}
              className="rounded-lg bg-[#2858a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#204987]"
            >
              + Add Administrator
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <span>{success}</span>
            {undoAdminId && (
              <button
                onClick={handleUndo}
                disabled={actionLoadingId === undoAdminId}
                className="font-semibold underline hover:text-emerald-950 disabled:opacity-50"
              >
                {actionLoadingId === undoAdminId ? "Undoing..." : "Undo"}
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Administrators", value: stats.total },
            { label: "Active Accounts", value: stats.active },
            { label: "Inactive Accounts", value: stats.inactive },
            { label: "Locked Accounts", value: stats.locked },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{item.label}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Manufacturer Administrators
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredAdmins.length} of {admins.length} accounts
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search name, email or phone..."
                className={`${inputClass} sm:w-64`}
              />

              <select
                value={selectedStatus}
                onChange={(event) =>
                  setSelectedStatus(event.target.value as "ALL" | AccountStatus)
                }
                className={`${inputClass} sm:w-44`}
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="LOCKED">Locked</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading administrator accounts...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Administrator</th>
                    <th className="px-5 py-4 font-semibold">Contact</th>
                    <th className="px-5 py-4 font-semibold">NIC</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredAdmins.map((admin) => (
                    <tr key={admin.userId} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {admin.fullName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Manufacturer Admin
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-slate-700">{admin.email}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {admin.phone || "No phone"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {admin.nic || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass(admin.accountStatus)}`}>
                          {admin.accountStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => {
                              setSelectedAdmin(admin);
                              setModal("VIEW");
                            }}
                            className="font-medium text-slate-600 hover:text-[#2858a8]"
                          >
                            View
                          </button>

                          {admin.accountStatus !== "INACTIVE" && (
                            <button
                              onClick={() => openEditModal(admin)}
                              className="font-medium text-[#2858a8] hover:underline"
                            >
                              Edit
                            </button>
                          )}

                          {admin.accountStatus === "LOCKED" && (
                            <button
                              onClick={() => handleUnlock(admin)}
                              disabled={actionLoadingId === admin.userId}
                              className="font-medium text-emerald-700 hover:underline disabled:opacity-50"
                            >
                              Unlock
                            </button>
                          )}

                          {admin.accountStatus === "INACTIVE" && (
                            <button
                              onClick={() => handleReactivate(admin)}
                              disabled={actionLoadingId === admin.userId}
                              className="font-medium text-emerald-700 hover:underline disabled:opacity-50"
                            >
                              Reactivate
                            </button>
                          )}

                          {admin.accountStatus !== "INACTIVE" && (
                            <button
                              onClick={() => handleDeactivate(admin)}
                              disabled={actionLoadingId === admin.userId}
                              className="font-medium text-red-600 hover:underline disabled:opacity-50"
                            >
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredAdmins.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center">
                        <p className="font-medium text-slate-700">
                          No administrators found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Try another search or status filter.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {(modal === "ADD" || modal === "EDIT") && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">
              <div className="border-b border-slate-200 p-5">
                <h2 className="text-lg font-bold text-slate-900">
                  {modal === "ADD" ? "Create Manufacturer Admin" : "Edit Manufacturer Admin"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {modal === "ADD"
                    ? "Create a new account with an initial password."
                    : "Update the administrator's contact details."}
                </p>
              </div>

              <div className="space-y-4 p-5">
                {error && (
                  <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {[
                  { label: "Full Name", key: "fullName", type: "text" },
                  { label: "Email Address", key: "email", type: "email" },
                  { label: "Phone Number", key: "phone", type: "tel" },
                  ...(modal === "ADD"
                    ? [
                      { label: "NIC (optional)", key: "nic", type: "text" },
                      { label: "Initial Password", key: "password", type: "password" },
                    ]
                    : []),
                ].map((field) => (
                  <label key={field.key} className="block space-y-1.5">
                    <span className="text-sm font-medium text-slate-700">
                      {field.label}
                    </span>
                    <input
                      type={field.type}
                      value={form[field.key as keyof AdminForm]}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          [field.key]: event.target.value,
                        }))
                      }
                      className={inputClass}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      autoComplete={field.key === "password" ? "new-password" : "off"}
                    />
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 p-5">
                <button
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#204987] disabled:opacity-60"
                >
                  {saving ? "Saving..." : modal === "ADD" ? "Create Account" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}

        {modal === "VIEW" && selectedAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
              <div className="border-b border-slate-200 p-5">
                <h2 className="text-lg font-bold text-slate-900">
                  Administrator Details
                </h2>
              </div>

              <div className="space-y-4 p-5">
                {[
                  ["Full Name", selectedAdmin.fullName],
                  ["Email", selectedAdmin.email],
                  ["Phone", selectedAdmin.phone || "Not provided"],
                  ["NIC", selectedAdmin.nic || "Not provided"],
                  ["Role", selectedAdmin.role],
                  ["Account Status", selectedAdmin.accountStatus],
                  ["Last Login", selectedAdmin.lastLoginAt
                    ? new Date(selectedAdmin.lastLoginAt).toLocaleString()
                    : "Never logged in"],
                  ["Created At", selectedAdmin.createdAt
                    ? new Date(selectedAdmin.createdAt).toLocaleString()
                    : "Not available"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-right font-medium text-slate-800">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end border-t border-slate-200 p-5">
                <button
                  onClick={closeModal}
                  className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#204987]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminList;
