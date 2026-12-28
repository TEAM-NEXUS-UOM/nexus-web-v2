import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../../shared/components/auth/useAuth";
import { LOGIN_PATH } from "../../../shared/services/authService";

import {
  getAllManufacturerAdmins,
  addManufacturerAdmin,
  updateManufacturerAdmin,
  deleteManufacturerAdmin,
} from "../../../shared/services/adminService";

import type {
  ManufacturerAdmin,
} from "../../../shared/types/manufacturerAdmin.types";

import type {
  AccountStatus,
} from "../../../shared/types/common";

function AdminList() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");

  const [admins, setAdmins] = useState<ManufacturerAdmin[]>([]);
  const [loading, setLoading] = useState(true);

  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);

  const [newAdmin, setNewAdmin] = useState({
    fullName: "",
    email: "",
    phone: "",
    nic: "",
    line1: "",
    city: "",
    district: "",
  });

  const [selectedStatus, setSelectedStatus] = useState<
    "ALL" | AccountStatus
  >("ALL");

  const [selectedAdmin, setSelectedAdmin] =
    useState<ManufacturerAdmin | null>(null);

  const [editingAdmin, setEditingAdmin] =
    useState<ManufacturerAdmin | null>(null);

  // Load Manufacturer Admins through service
  useEffect(() => {
    const loadAdmins = async () => {
      try {
        setLoading(true);

        const data = await getAllManufacturerAdmins();
        setAdmins(data);
      } catch (error) {
        console.error("Failed to load Manufacturer Admins:", error);
        alert("Unable to load Manufacturer Admins.");
      } finally {
        setLoading(false);
      }
    };

    loadAdmins();
  }, []);

  // Logout
  const handleLogout = () => {
    logout();
    navigate(LOGIN_PATH, { replace: true });
  };

  // Save edited administrator
  const handleSave = async () => {
    if (!editingAdmin) return;

    try {
      const updatedAdmin = await updateManufacturerAdmin(
        editingAdmin.userId,
        editForm
      );

      setAdmins((currentAdmins) =>
        currentAdmins.map((admin) =>
          admin.userId === updatedAdmin.userId
            ? updatedAdmin
            : admin
        )
      );

      setEditingAdmin(null);
    } catch (error) {
      console.error("Failed to update administrator:", error);
      alert("Unable to update Manufacturer Admin.");
    }
  };

  // Delete administrator
  const handleDelete = async (adminId: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this administrator?"
    );

    if (!confirmDelete) return;

    try {
      await deleteManufacturerAdmin(adminId);

      setAdmins((currentAdmins) =>
        currentAdmins.filter((admin) => admin.userId !== adminId)
      );

      if (selectedAdmin?.userId === adminId) {
        setSelectedAdmin(null);
      }

      if (editingAdmin?.userId === adminId) {
        setEditingAdmin(null);
      }
    } catch (error) {
      console.error("Failed to delete administrator:", error);
      alert("Unable to delete Manufacturer Admin.");
    }
  };

  // Add new administrator
  const handleAdd = async () => {
    if (!newAdmin.fullName || !newAdmin.email || !newAdmin.phone) {
      alert("Please fill in Full Name, Email and Phone.");
      return;
    }

    try {
      const createdAdmin = await addManufacturerAdmin(newAdmin);

      setAdmins((currentAdmins) => [
        ...currentAdmins,
        createdAdmin,
      ]);

      setNewAdmin({
        fullName: "",
        email: "",
        phone: "",
        nic: "",
        line1: "",
        city: "",
        district: "",
      });

      setShowAddForm(false);
      setSelectedStatus("ALL");
      setSearchTerm("");
    } catch (error) {
      console.error("Failed to add administrator:", error);
      alert("Unable to add Manufacturer Admin.");
    }
  };

  // Search and filter
  const filteredAdmins = admins.filter((admin) => {
    const matchesSearch = admin.fullName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      selectedStatus === "ALL" ||
      admin.accountStatus === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  // Show loading state while fetching administrators
  if (loading) {
    return (
      <div className="p-6">
        <p className="text-slate-600">
          Loading Manufacturer Administrators...
        </p>
      </div>
    );
  }

  // Keep the existing JSX below this point.

  return (
    <div className="p-6">

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manufacturer Administrators
          </h1>

          <p className="mt-2 text-slate-600">
            Manage manufacturer administrator accounts.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          + Add Admin
        </button>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search by name..."
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        className="mt-6 w-full rounded-lg border border-slate-300 p-3"
      />

      {/* Status Filter */}
      <select
        value={selectedStatus}
        onChange={(event) =>
          setSelectedStatus(event.target.value as "ALL" | AccountStatus)
        }
        className="mt-4 w-full rounded-lg border border-slate-300 p-3"
      >
        <option value="ALL">All Admins</option>
        <option value="ACTIVE">Active Admins</option>
        <option value="INACTIVE">Inactive Admins</option>
        <option value="LOCKED">Locked Admins</option>
      </select>

      <p className="mt-4 text-sm text-slate-600">
        Showing {filteredAdmins.length} of {admins.length} administrators
      </p>

      {/* Add Admin Form */}
      {showAddForm && (
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-slate-900">
            Add New Manufacturer Admin
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Full Name
              </label>
              <input
                type="text"
                value={newAdmin.fullName}
                onChange={(event) =>
                  setNewAdmin({ ...newAdmin, fullName: event.target.value })
                }
                placeholder="Enter full name"
                className="w-full rounded-lg border border-slate-300 p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Email
              </label>
              <input
                type="email"
                value={newAdmin.email}
                onChange={(event) =>
                  setNewAdmin({ ...newAdmin, email: event.target.value })
                }
                placeholder="Enter email"
                className="w-full rounded-lg border border-slate-300 p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Phone
              </label>
              <input
                type="text"
                value={newAdmin.phone}
                onChange={(event) =>
                  setNewAdmin({ ...newAdmin, phone: event.target.value })
                }
                placeholder="Enter phone number"
                className="w-full rounded-lg border border-slate-300 p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                NIC
              </label>
              <input
                type="text"
                value={newAdmin.nic}
                onChange={(event) =>
                  setNewAdmin({ ...newAdmin, nic: event.target.value })
                }
                placeholder="Enter NIC"
                className="w-full rounded-lg border border-slate-300 p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Address
              </label>
              <input
                type="text"
                value={newAdmin.line1}
                onChange={(event) =>
                  setNewAdmin({ ...newAdmin, line1: event.target.value })
                }
                placeholder="Enter address"
                className="w-full rounded-lg border border-slate-300 p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                City
              </label>
              <input
                type="text"
                value={newAdmin.city}
                onChange={(event) =>
                  setNewAdmin({ ...newAdmin, city: event.target.value })
                }
                placeholder="Enter city"
                className="w-full rounded-lg border border-slate-300 p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                District
              </label>
              <input
                type="text"
                value={newAdmin.district}
                onChange={(event) =>
                  setNewAdmin({ ...newAdmin, district: event.target.value })
                }
                placeholder="Enter district"
                className="w-full rounded-lg border border-slate-300 p-2"
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleAdd}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Save Admin
            </button>

            <button
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-300 px-5 py-2 text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Admin Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse bg-white text-left">
          <thead>
            <tr className="border-b bg-slate-100">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">City</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredAdmins.length > 0 ? (
              filteredAdmins.map((admin) => (
                <tr key={admin.userId} className="border-b">
                  <td className="p-3">{admin.fullName}</td>
                  <td className="p-3">{admin.email}</td>
                  <td className="p-3">{admin.phone}</td>
                  <td className="p-3">{admin.city}</td>
                  <td className="p-3">{admin.accountStatus}</td>

                  <td className="p-3">
                    <button
                      onClick={() => setSelectedAdmin(admin)}
                      className="mr-3 text-blue-600 hover:underline"
                    >
                      View
                    </button>

                    <button
                      onClick={() => {
                        setEditingAdmin(admin);
                        setEditForm({
                          fullName: admin.fullName,
                          email: admin.email ?? "",
                          phone: admin.phone,
                        });
                      }}
                      className="text-green-600 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(admin.userId)}
                      className="ml-3 text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-4 text-center text-slate-500">
                  No administrators found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View Admin Details */}
      {selectedAdmin && (
        <div className="mt-6 rounded-lg border bg-white p-5">
          <h2 className="text-xl font-bold">Admin Details</h2>

          <p className="mt-3">
            <strong>Name:</strong> {selectedAdmin.fullName}
          </p>

          <p>
            <strong>Email:</strong> {selectedAdmin.email}
          </p>

          <p>
            <strong>Phone:</strong> {selectedAdmin.phone}
          </p>

          <p>
            <strong>NIC:</strong> {selectedAdmin.nic || "Not provided"}
          </p>

          <p>
            <strong>City:</strong> {selectedAdmin.city}
          </p>

          <p>
            <strong>Status:</strong> {selectedAdmin.accountStatus}
          </p>

          <button
            onClick={() => setSelectedAdmin(null)}
            className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-white"
          >
            Close
          </button>
        </div>
      )}

      {/* Edit Admin */}
      {editingAdmin && (
        <div className="mt-6 rounded-lg border bg-white p-5">
          <h2 className="text-xl font-bold">Edit Admin</h2>

          <div className="mt-4 space-y-4">
            <div>
              <label className="block font-medium">Full Name</label>
              <input
                type="text"
                value={editForm.fullName}
                onChange={(event) =>
                  setEditForm({ ...editForm, fullName: event.target.value })
                }
                className="mt-1 w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="block font-medium">Email</label>
              <input
                type="email"
                value={editForm.email}
                onChange={(event) =>
                  setEditForm({ ...editForm, email: event.target.value })
                }
                className="mt-1 w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="block font-medium">Phone</label>
              <input
                type="text"
                value={editForm.phone}
                onChange={(event) =>
                  setEditForm({ ...editForm, phone: event.target.value })
                }
                className="mt-1 w-full rounded-lg border p-3"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setEditingAdmin(null)}
                className="rounded-lg border px-4 py-2"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Button - Bottom Left */}
      <div className="mt-10 border-t border-slate-200 pt-5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-white transition hover:bg-slate-700"
        >
          <span>↪</span>
          Logout
        </button>
      </div>

    </div>
  );
}

export default AdminList;
