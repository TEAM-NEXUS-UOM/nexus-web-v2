
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type FormEvent,
} from "react";

import {
    createEmployee,
    deactivateEmployee,
    getEmployeeLookups,
    getEmployees,
    reactivateEmployee,
    unlockEmployee,
    updateEmployee,
} from "../services/employeeService";

import type {
    Employee,
    EmployeeRole,
    AgencyOption,
    WarehouseOption,
} from "../types/employee.types";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

type EmployeeForm = {
    fullName: string;
    email: string;
    contactNumber: string;
    nic: string;
    password: string;
    role: EmployeeRole;
    agencyId: string;
    warehouseId: string;
};

const EMPTY_FORM: EmployeeForm = {
    fullName: "",
    email: "",
    contactNumber: "",
    nic: "",
    password: "",
    role: "AGENCY_MANAGER",
    agencyId: "",
    warehouseId: "",
};

const ROLE_LABELS: Record<EmployeeRole, string> = {
    AGENCY_MANAGER: "Agency Manager",
    WAREHOUSE_ADMIN: "Warehouse Admin",
    WAREHOUSE_SUPERVISOR: "Warehouse Supervisor",
};

const ACTION_LABELS = {
    deactivate: "deactivate",
    reactivate: "reactivate",
    unlock: "unlock",
};

const ACTION_SUCCESS_MESSAGES = {
    deactivate: "deactivated",
    reactivate: "reactivated",
    unlock: "unlocked",
};

function getStatusClass(status: Employee["accountStatus"]): string {
    switch (status) {
        case "ACTIVE":
            return "bg-emerald-50 text-emerald-700";
        case "INACTIVE":
            return "bg-slate-100 text-slate-600";
        case "LOCKED":
            return "bg-red-50 text-red-700";
        default:
            return "bg-slate-100 text-slate-600";
    }
}

function formatDate(value?: string | null): string {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-GB");
}

function EmployeeManagement() {
    const { notify } = useManufacturerNotification();

    const [employees, setEmployees] = useState<Employee[]>([]);
    const [agencies, setAgencies] = useState<AgencyOption[]>([]);
    const [warehouses, setWarehouses] = useState<WarehouseOption[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionUserId, setActionUserId] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [form, setForm] = useState<EmployeeForm>(EMPTY_FORM);

    // Load employees and dropdown lookup data from the backend.
    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            const [employeeData, lookupData] = await Promise.all([
                getEmployees(),
                getEmployeeLookups(),
            ]);

            setEmployees(employeeData);
            setAgencies(lookupData.agencies);
            setWarehouses(lookupData.warehouses);
        } catch (error) {
            console.error("Failed to load Employee Management data:", error);

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to load employee information.",
            });
        } finally {
            setLoading(false);
        }
    }, [notify]);

    useEffect(() => {
        let active = true;

        const fetchData = async () => {
            try {
                const [employeeData, lookupData] = await Promise.all([
                    getEmployees(),
                    getEmployeeLookups(),
                ]);

                if (!active) {
                    return;
                }

                setEmployees(employeeData);
                setAgencies(lookupData.agencies);
                setWarehouses(lookupData.warehouses);
            } catch (error) {
                console.error("Failed to load Employee Management data:", error);

                if (active) {
                    notify({
                        type: "error",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Unable to load employee information.",
                    });
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchData();

        return () => {
            active = false;
        };
    }, [notify]);

    // Apply search, role and account-status filters.
    const filteredEmployees = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return employees.filter((employee) => {
            const matchesSearch = [
                employee.fullName,
                employee.email,
                employee.nic,
                employee.contactNumber,
                employee.agencyName ?? "",
                employee.warehouseName ?? "",
            ]
                .join(" ")
                .toLowerCase()
                .includes(normalizedSearch);

            const matchesRole =
                roleFilter === "ALL" || employee.role === roleFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                employee.accountStatus === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [employees, search, roleFilter, statusFilter]);

    // Calculate account-status summary counts.
    const activeCount = employees.filter(
        (employee) => employee.accountStatus === "ACTIVE",
    ).length;

    const inactiveCount = employees.filter(
        (employee) => employee.accountStatus === "INACTIVE",
    ).length;

    const lockedCount = employees.filter(
        (employee) => employee.accountStatus === "LOCKED",
    ).length;

    // Open the modal for creating a new employee.
    const openCreateModal = () => {
        setEditingEmployee(null);
        setForm(EMPTY_FORM);
        setModalOpen(true);
    };

    // Open the modal with the selected employee's current details.
    const openEditModal = (employee: Employee) => {
        setEditingEmployee(employee);

        setForm({
            fullName: employee.fullName,
            email: employee.email,
            contactNumber: employee.contactNumber,
            nic: employee.nic,
            password: "",
            role: employee.role,
            agencyId: employee.agencyId ?? "",
            warehouseId: employee.warehouseId ?? "",
        });

        setModalOpen(true);
    };

    // Close the modal and reset its form.
    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingEmployee(null);
        setForm(EMPTY_FORM);
    };

    // Update one field without replacing the other form values.
    const updateForm = <K extends keyof EmployeeForm>(
        field: K,
        value: EmployeeForm[K],
    ) => {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    };

    // Validate and submit employee create/update requests.
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.fullName.trim() || !form.email.trim()) {
            notify({
                type: "error",
                message: "Full name and email are required.",
            });
            return;
        }

        if (!form.contactNumber.trim() || !form.nic.trim()) {
            notify({
                type: "error",
                message: "Contact number and NIC are required.",
            });
            return;
        }

        if (!editingEmployee && !form.password.trim()) {
            notify({
                type: "error",
                message: "An initial password is required.",
            });
            return;
        }

        if (
            form.role === "AGENCY_MANAGER" &&
            !form.agencyId
        ) {
            notify({
                type: "error",
                message: "Please select an agency.",
            });
            return;
        }

        if (
            form.role !== "AGENCY_MANAGER" &&
            !form.warehouseId
        ) {
            notify({
                type: "error",
                message: "Please select a warehouse.",
            });
            return;
        }

        try {
            setSaving(true);

            if (editingEmployee) {
                // Update an existing employee.
                await updateEmployee(
                    editingEmployee.userId,
                    editingEmployee.role,
                    {
                        fullName: form.fullName.trim(),
                        email: form.email.trim(),
                        contactNumber: form.contactNumber.trim(),
                        agencyId: form.agencyId || undefined,
                        warehouseId: form.warehouseId || undefined,
                    },
                );

                notify({
                    type: "success",
                    message: "Employee details updated successfully.",
                });
            } else {
                // Create a new employee account.
                await createEmployee({
                    fullName: form.fullName.trim(),
                    email: form.email.trim(),
                    contactNumber: form.contactNumber.trim(),
                    nic: form.nic.trim(),
                    password: form.password,
                    role: form.role,
                    agencyId: form.agencyId || undefined,
                    warehouseId: form.warehouseId || undefined,
                });

                notify({
                    type: "success",
                    message: "Employee created successfully.",
                });
            }

            setModalOpen(false);
            setEditingEmployee(null);
            setForm(EMPTY_FORM);

            await loadData();
        } catch (error) {
            console.error("Failed to save employee:", error);

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to save employee.",
            });
        } finally {
            setSaving(false);
        }
    };

    // Perform deactivate, reactivate or unlock actions.
    const handleEmployeeAction = async (
        employee: Employee,
        action: "deactivate" | "reactivate" | "unlock",
    ) => {
        const confirmed = window.confirm(
            `Are you sure you want to ${ACTION_LABELS[action]} ${employee.fullName}?`,
        );

        if (!confirmed) return;

        try {
            setActionUserId(employee.userId);

            if (action === "deactivate") {
                await deactivateEmployee(employee.userId, employee.role);
            } else if (action === "reactivate") {
                await reactivateEmployee(employee.userId, employee.role);
            } else {
                await unlockEmployee(employee.userId, employee.role);
            }

            notify({
                type: "success",
                message: `${employee.fullName} was ${ACTION_SUCCESS_MESSAGES[action]} successfully.`,
            });

            await loadData();
        } catch (error) {
            console.error(`Failed to ${action} employee:`, error);

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : `Unable to ${action} employee.`,
            });
        } finally {
            setActionUserId(null);
        }
    };

    return (
        <div className="nx-themed space-y-6 bg-canvas text-ink">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-ink">
                        Employee Management
                    </h1>

                    <p className="mt-1 text-sm text-ink-2">
                        Manage agency and warehouse employees under your manufacturing account.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand/90"
                >
                    + Add Employee
                </button>
            </div>

            {/* Account summary cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
                    <p className="text-sm text-ink-2">Active Employees</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-700">
                        {activeCount}
                    </p>
                </div>

                <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
                    <p className="text-sm text-ink-2">Inactive Employees</p>
                    <p className="mt-2 text-2xl font-bold text-ink">
                        {inactiveCount}
                    </p>
                </div>

                <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
                    <p className="text-sm text-ink-2">Locked Accounts</p>
                    <p className="mt-2 text-2xl font-bold text-red-700">
                        {lockedCount}
                    </p>
                </div>
            </section>

            {/* Search and filters */}
            <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            Search Employees
                        </label>

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Name, email, NIC or contact..."
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            Employee Role
                        </label>

                        <select
                            value={roleFilter}
                            onChange={(event) => setRoleFilter(event.target.value)}
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        >
                            <option value="ALL">All Roles</option>
                            <option value="AGENCY_MANAGER">Agency Manager</option>
                            <option value="WAREHOUSE_ADMIN">Warehouse Admin</option>
                            <option value="WAREHOUSE_SUPERVISOR">Warehouse Supervisor</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            Account Status
                        </label>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        >
                            <option value="ALL">All Statuses</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="LOCKED">Locked</option>
                        </select>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setSearch("");
                        setRoleFilter("ALL");
                        setStatusFilter("ALL");
                    }}
                    className="mt-4 text-sm font-semibold text-ink-2 underline-offset-4 hover:text-ink hover:underline"
                >
                    Clear filters
                </button>
            </section>

            {/* Employee directory */}
            <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                    <div>
                        <h2 className="font-semibold text-ink">
                            Employee Directory
                        </h2>

                        <p className="mt-1 text-xs text-ink-2">
                            {filteredEmployees.length} employee(s) found
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => void loadData()}
                        disabled={loading}
                        className="rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink-2 hover:bg-canvas disabled:opacity-50"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-sm text-ink-2">
                        Loading employees...
                    </div>
                ) : filteredEmployees.length === 0 ? (
                    <div className="p-12 text-center">
                        <p className="font-semibold text-ink">
                            No employees found
                        </p>

                        <p className="mt-1 text-sm text-ink-2">
                            Try changing the filters or add a new employee.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left text-sm">
                            <thead className="bg-canvas text-xs uppercase text-ink-2">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Employee</th>
                                    <th className="px-5 py-3 font-semibold">Role</th>
                                    <th className="px-5 py-3 font-semibold">Assigned To</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                    <th className="px-5 py-3 font-semibold">Last Login</th>
                                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-line">
                                {filteredEmployees.map((employee) => (
                                    <tr
                                        key={employee.userId}
                                        className="hover:bg-canvas/60"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-ink">
                                                {employee.fullName}
                                            </p>

                                            <p className="mt-1 text-xs text-ink-2">
                                                {employee.email}
                                            </p>

                                            <p className="mt-1 text-xs text-ink-3">
                                                {employee.contactNumber}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-ink">
                                            {ROLE_LABELS[employee.role]}
                                        </td>

                                        <td className="px-5 py-4 text-ink-2">
                                            {employee.role === "AGENCY_MANAGER"
                                                ? employee.agencyName ?? "—"
                                                : employee.warehouseName ?? "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${getStatusClass(employee.accountStatus)}`}
                                            >
                                                {employee.accountStatus}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-ink-2">
                                            {formatDate(employee.lastLoginAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(employee)}
                                                    className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-canvas"
                                                >
                                                    Edit
                                                </button>

                                                {employee.accountStatus === "ACTIVE" && (
                                                    <button
                                                        type="button"
                                                        disabled={actionUserId === employee.userId}
                                                        onClick={() => void handleEmployeeAction(employee, "deactivate")}
                                                        className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        Deactivate
                                                    </button>
                                                )}

                                                {employee.accountStatus === "INACTIVE" && (
                                                    <button
                                                        type="button"
                                                        disabled={actionUserId === employee.userId}
                                                        onClick={() => void handleEmployeeAction(employee, "reactivate")}
                                                        className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                                                    >
                                                        Reactivate
                                                    </button>
                                                )}

                                                {employee.accountStatus === "LOCKED" && (
                                                    <button
                                                        type="button"
                                                        disabled={actionUserId === employee.userId}
                                                        onClick={() => void handleEmployeeAction(employee, "unlock")}
                                                        className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-brand hover:bg-brand/5 disabled:opacity-50"
                                                    >
                                                        Unlock
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Create and edit employee modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
                    <div className="my-auto w-full max-w-2xl rounded-xl border border-line bg-surface shadow-xl">
                        <div className="flex items-center justify-between border-b border-line px-6 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-ink">
                                    {editingEmployee ? "Edit Employee" : "Add Employee"}
                                </h2>

                                <p className="mt-1 text-xs text-ink-2">
                                    {editingEmployee
                                        ? "Update employee information and assignment."
                                        : "Create a new employee account."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-md px-2 py-1 text-xl text-ink-2 hover:bg-canvas"
                                aria-label="Close"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Full Name *
                                    </label>

                                    <input
                                        required
                                        value={form.fullName}
                                        onChange={(event) => updateForm("fullName", event.target.value)}
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                        placeholder="Employee full name"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Email *
                                    </label>

                                    <input
                                        required
                                        type="email"
                                        value={form.email}
                                        onChange={(event) => updateForm("email", event.target.value)}
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                        placeholder="employee@nexus.lk"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Contact Number *
                                    </label>

                                    <input
                                        required
                                        value={form.contactNumber}
                                        onChange={(event) => updateForm("contactNumber", event.target.value)}
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                        placeholder="07XXXXXXXX"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        NIC *
                                    </label>

                                    <input
                                        required
                                        disabled={Boolean(editingEmployee)}
                                        value={form.nic}
                                        onChange={(event) => updateForm("nic", event.target.value)}
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand disabled:bg-canvas disabled:text-ink-3"
                                        placeholder="NIC number"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Employee Role *
                                    </label>

                                    <select
                                        required
                                        disabled={Boolean(editingEmployee)}
                                        value={form.role}
                                        onChange={(event) => {
                                            const role = event.target.value as EmployeeRole;

                                            setForm((current) => ({
                                                ...current,
                                                role,
                                                agencyId: "",
                                                warehouseId: "",
                                            }));
                                        }}
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand disabled:bg-canvas"
                                    >
                                        <option value="AGENCY_MANAGER">Agency Manager</option>
                                        <option value="WAREHOUSE_ADMIN">Warehouse Admin</option>
                                        <option value="WAREHOUSE_SUPERVISOR">Warehouse Supervisor</option>
                                    </select>
                                </div>

                                {form.role === "AGENCY_MANAGER" ? (
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                            Assign Agency *
                                        </label>

                                        <select
                                            required
                                            value={form.agencyId}
                                            onChange={(event) => updateForm("agencyId", event.target.value)}
                                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                        >
                                            <option value="">Select an agency</option>

                                            {agencies.map((agency) => (
                                                <option
                                                    key={agency.agencyId}
                                                    value={agency.agencyId}
                                                >
                                                    {agency.agencyName} ({agency.agencyCode})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                            Assign Warehouse *
                                        </label>

                                        <select
                                            required
                                            value={form.warehouseId}
                                            onChange={(event) => updateForm("warehouseId", event.target.value)}
                                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                        >
                                            <option value="">Select a warehouse</option>

                                            {warehouses.map((warehouse) => (
                                                <option
                                                    key={warehouse.warehouseId}
                                                    value={warehouse.warehouseId}
                                                >
                                                    {warehouse.warehouseName} ({warehouse.warehouseCode})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {!editingEmployee && (
                                    <div className="sm:col-span-2">
                                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                            Initial Password *
                                        </label>

                                        <input
                                            required
                                            type="password"
                                            autoComplete="new-password"
                                            value={form.password}
                                            onChange={(event) => updateForm("password", event.target.value)}
                                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                            placeholder="Enter an initial password"
                                        />

                                        <p className="mt-1.5 text-xs text-ink-3">
                                            The password will be handled by the backend account creation process.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 border-t border-line pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink-2 hover:bg-canvas disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingEmployee
                                            ? "Save Changes"
                                            : "Create Employee"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EmployeeManagement;
