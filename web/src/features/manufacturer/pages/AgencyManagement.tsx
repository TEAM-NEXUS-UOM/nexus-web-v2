
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type FormEvent,
} from "react";

import {
    createAgency,
    deactivateAgency,
    getAgencies,
    reactivateAgency,
    updateAgency,
} from "../services/agencyManagementService";

import type {
    Agency,
    AgencyFormData,
    AgencyRequest,
} from "../types/agency.types";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

const EMPTY_FORM: AgencyFormData = {
    agencyCode: "",
    agencyName: "",
    email: "",
    contactNumber: "",
    address: "",
    latitude: "",
    longitude: "",
};

function formatDate(value?: string | null): string {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-GB");
}

function AgencyManagement() {
    const { notify } = useManufacturerNotification();

    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionAgencyId, setActionAgencyId] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingAgency, setEditingAgency] = useState<Agency | null>(null);
    const [form, setForm] = useState<AgencyFormData>(EMPTY_FORM);

    // Load agency records from backend.
    const loadAgencies = useCallback(async () => {
        try {
            setLoading(true);

            const data = await getAgencies();
            setAgencies(data);
        } catch (error) {
            console.error("Failed to load agencies:", error);

            notify({
                type: "error",
                title: "Loading Failed",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to load agencies.",
            });
        } finally {
            setLoading(false);
        }
    }, [notify]);

    // Initial loading.
    useEffect(() => {
        let active = true;

        const fetchAgencies = async () => {
            try {
                const data = await getAgencies();

                if (active) {
                    setAgencies(data);
                }
            } catch (error) {
                console.error("Failed to load agencies:", error);

                if (active) {
                    notify({
                        type: "error",
                        title: "Loading Failed",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Unable to load agencies.",
                    });
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchAgencies();

        return () => {
            active = false;
        };
    }, [notify]);

    // Filter agencies by search text and account status.
    const filteredAgencies = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return agencies.filter((agency) => {
            const matchesSearch = [
                agency.agencyCode,
                agency.agencyName,
                agency.email ?? "",
                agency.contactNumber,
                agency.address,
            ]
                .join(" ")
                .toLowerCase()
                .includes(normalizedSearch);

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && agency.active) ||
                (statusFilter === "INACTIVE" && !agency.active);

            return matchesSearch && matchesStatus;
        });
    }, [agencies, search, statusFilter]);

    const activeCount = agencies.filter(
        (agency) => agency.active,
    ).length;

    const inactiveCount = agencies.filter(
        (agency) => !agency.active,
    ).length;

    // Update one form field.
    const updateForm = <K extends keyof AgencyFormData>(
        field: K,
        value: AgencyFormData[K],
    ) => {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    };

    // Open create modal.
    const openCreateModal = () => {
        setEditingAgency(null);
        setForm(EMPTY_FORM);
        setModalOpen(true);
    };

    // Open edit modal with existing agency details.
    const openEditModal = (agency: Agency) => {
        setEditingAgency(agency);

        setForm({
            agencyCode: agency.agencyCode,
            agencyName: agency.agencyName,
            email: agency.email ?? "",
            contactNumber: agency.contactNumber,
            address: agency.address,
            latitude: agency.latitude?.toString() ?? "",
            longitude: agency.longitude?.toString() ?? "",
        });

        setModalOpen(true);
    };

    // Close modal and reset form.
    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingAgency(null);
        setForm(EMPTY_FORM);
    };

    // Convert form values into backend request format.
    const buildRequest = (): AgencyRequest => {
        const latitude = form.latitude.trim();
        const longitude = form.longitude.trim();

        return {
            agencyCode: form.agencyCode.trim(),
            agencyName: form.agencyName.trim(),
            email: form.email.trim() || null,
            contactNumber: form.contactNumber.trim(),
            address: form.address.trim(),
            latitude: latitude ? Number(latitude) : null,
            longitude: longitude ? Number(longitude) : null,
        };
    };

    // Validate and submit create/update requests.
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (
            !form.agencyCode.trim() ||
            !form.agencyName.trim() ||
            !form.contactNumber.trim() ||
            !form.address.trim()
        ) {
            notify({
                type: "error",
                title: "Validation Error",
                message:
                    "Agency code, name, contact number and address are required.",
            });
            return;
        }

        if (
            form.latitude.trim() &&
            !Number.isFinite(Number(form.latitude))
        ) {
            notify({
                type: "error",
                title: "Invalid Latitude",
                message: "Please enter a valid latitude.",
            });
            return;
        }

        if (
            form.longitude.trim() &&
            !Number.isFinite(Number(form.longitude))
        ) {
            notify({
                type: "error",
                title: "Invalid Longitude",
                message: "Please enter a valid longitude.",
            });
            return;
        }

        const latitude = form.latitude.trim()
            ? Number(form.latitude)
            : null;

        const longitude = form.longitude.trim()
            ? Number(form.longitude)
            : null;

        if ((latitude === null) !== (longitude === null)) {
            notify({
                type: "error",
                title: "Location Required",
                message:
                    "Please provide both latitude and longitude, or leave both empty.",
            });
            return;
        }

        if (latitude !== null && (latitude < -90 || latitude > 90)) {
            notify({
                type: "error",
                title: "Invalid Latitude",
                message: "Latitude must be between -90 and 90.",
            });
            return;
        }

        if (longitude !== null && (longitude < -180 || longitude > 180)) {
            notify({
                type: "error",
                title: "Invalid Longitude",
                message: "Longitude must be between -180 and 180.",
            });
            return;
        }

        try {
            setSaving(true);

            const request = buildRequest();

            if (editingAgency) {
                await updateAgency(editingAgency.agencyId, request);

                setModalOpen(false);
                setEditingAgency(null);
                setForm(EMPTY_FORM);

                notify({
                    type: "success",
                    title: "Agency Updated",
                    message: "Agency updated successfully.",
                });
            } else {
                await createAgency(request);

                setModalOpen(false);
                setEditingAgency(null);
                setForm(EMPTY_FORM);

                notify({
                    type: "success",
                    title: "Agency Created",
                    message: "Agency created successfully.",
                });
            }

            await loadAgencies();
        } catch (error) {
            console.error("Failed to save agency:", error);

            notify({
                type: "error",
                title: "Save Failed",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to save agency.",
            });
        } finally {
            setSaving(false);
        }
    };

    // Deactivate or reactivate an agency.
    const handleAgencyAction = async (
        agency: Agency,
        action: "deactivate" | "reactivate",
    ) => {
        const actionLabel = action === "deactivate"
            ? "deactivate"
            : "reactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${actionLabel} ${agency.agencyName}?`,
        );

        if (!confirmed) return;

        try {
            setActionAgencyId(agency.agencyId);

            if (action === "deactivate") {
                await deactivateAgency(agency.agencyId);

                notify({
                    type: "success",
                    title: "Agency Deactivated",
                    message: `${agency.agencyName} was deactivated successfully.`,
                });
            } else {
                await reactivateAgency(agency.agencyId);

                notify({
                    type: "success",
                    title: "Agency Reactivated",
                    message: `${agency.agencyName} was reactivated successfully.`,
                });
            }

            await loadAgencies();
        } catch (error) {
            console.error(`Failed to ${action} agency:`, error);

            notify({
                type: "error",
                title: "Agency Action Failed",
                message:
                    error instanceof Error
                        ? error.message
                        : `Unable to ${action} agency.`,
            });
        } finally {
            setActionAgencyId(null);
        }
    };

    return (
        <div className="nx-themed space-y-6 bg-canvas text-ink">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-ink">
                        Agency Management
                    </h1>

                    <p className="mt-1 text-sm text-ink-2">
                        Create, update and manage agencies assigned to your manufacturing business.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand/90"
                >
                    + Add Agency
                </button>
            </div>

            {/* Summary cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
                    <p className="text-sm text-ink-2">Active Agencies</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-700">
                        {activeCount}
                    </p>
                </div>

                <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
                    <p className="text-sm text-ink-2">Inactive Agencies</p>
                    <p className="mt-2 text-2xl font-bold text-ink">
                        {inactiveCount}
                    </p>
                </div>
            </section>

            {/* Search and filters */}
            <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            Search Agencies
                        </label>

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Agency name, code, email or contact..."
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            Agency Status
                        </label>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        >
                            <option value="ALL">All Agencies</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setSearch("");
                        setStatusFilter("ALL");
                    }}
                    className="mt-4 text-sm font-semibold text-ink-2 underline-offset-4 hover:text-ink hover:underline"
                >
                    Clear filters
                </button>
            </section>

            {/* Agency directory */}
            <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                    <div>
                        <h2 className="font-semibold text-ink">
                            Agency Directory
                        </h2>

                        <p className="mt-1 text-xs text-ink-2">
                            {filteredAgencies.length} agency(ies) found
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => void loadAgencies()}
                        disabled={loading}
                        className="rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink-2 hover:bg-canvas disabled:opacity-50"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-sm text-ink-2">
                        Loading agencies...
                    </div>
                ) : filteredAgencies.length === 0 ? (
                    <div className="p-12 text-center">
                        <p className="font-semibold text-ink">
                            No agencies found
                        </p>

                        <p className="mt-1 text-sm text-ink-2">
                            Try changing the filters or add a new agency.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left text-sm">
                            <thead className="bg-canvas text-xs uppercase text-ink-2">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Agency</th>
                                    <th className="px-5 py-3 font-semibold">Contact</th>
                                    <th className="px-5 py-3 font-semibold">Address</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                    <th className="px-5 py-3 font-semibold">Created</th>
                                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-line">
                                {filteredAgencies.map((agency) => (
                                    <tr
                                        key={agency.agencyId}
                                        className="hover:bg-canvas/60"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-ink">
                                                {agency.agencyName}
                                            </p>

                                            <p className="mt-1 text-xs text-ink-2">
                                                {agency.agencyCode}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-ink">
                                                {agency.contactNumber}
                                            </p>

                                            <p className="mt-1 text-xs text-ink-2">
                                                {agency.email ?? "No email"}
                                            </p>
                                        </td>

                                        <td className="max-w-xs px-5 py-4 text-ink-2">
                                            <p className="line-clamp-2">
                                                {agency.address}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${agency.active
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-slate-100 text-slate-600"
                                                    }`}
                                            >
                                                {agency.active ? "ACTIVE" : "INACTIVE"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-ink-2">
                                            {formatDate(agency.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(agency)}
                                                    className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-canvas"
                                                >
                                                    Edit
                                                </button>

                                                {agency.active ? (
                                                    <button
                                                        type="button"
                                                        disabled={actionAgencyId === agency.agencyId}
                                                        onClick={() => void handleAgencyAction(agency, "deactivate")}
                                                        className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        Deactivate
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled={actionAgencyId === agency.agencyId}
                                                        onClick={() => void handleAgencyAction(agency, "reactivate")}
                                                        className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                                                    >
                                                        Reactivate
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

            {/* Create and edit modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
                    <div className="my-auto w-full max-w-2xl rounded-xl border border-line bg-surface shadow-xl">
                        <div className="flex items-center justify-between border-b border-line px-6 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-ink">
                                    {editingAgency ? "Edit Agency" : "Add Agency"}
                                </h2>

                                <p className="mt-1 text-xs text-ink-2">
                                    {editingAgency
                                        ? "Update agency information."
                                        : "Create a new agency record."}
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
                                        Agency Code *
                                    </label>

                                    <input
                                        required
                                        maxLength={20}
                                        value={form.agencyCode}
                                        onChange={(event) => updateForm("agencyCode", event.target.value)}
                                        placeholder="AGY-001"
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Agency Name *
                                    </label>

                                    <input
                                        required
                                        maxLength={150}
                                        value={form.agencyName}
                                        onChange={(event) => updateForm("agencyName", event.target.value)}
                                        placeholder="Agency name"
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Email
                                    </label>

                                    <input
                                        type="email"
                                        maxLength={150}
                                        value={form.email}
                                        onChange={(event) => updateForm("email", event.target.value)}
                                        placeholder="agency@example.com"
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Contact Number *
                                    </label>

                                    <input
                                        required
                                        maxLength={20}
                                        value={form.contactNumber}
                                        onChange={(event) => updateForm("contactNumber", event.target.value)}
                                        placeholder="07XXXXXXXX"
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Address *
                                    </label>

                                    <textarea
                                        required
                                        rows={3}
                                        value={form.address}
                                        onChange={(event) => updateForm("address", event.target.value)}
                                        placeholder="Agency address"
                                        className="w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Latitude
                                    </label>

                                    <input
                                        type="number"
                                        step="any"
                                        min="-90"
                                        max="90"
                                        value={form.latitude}
                                        onChange={(event) => updateForm("latitude", event.target.value)}
                                        placeholder="e.g. 6.9271"
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                                        Longitude
                                    </label>

                                    <input
                                        type="number"
                                        step="any"
                                        min="-180"
                                        max="180"
                                        value={form.longitude}
                                        onChange={(event) => updateForm("longitude", event.target.value)}
                                        placeholder="e.g. 79.8612"
                                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                                    />
                                </div>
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
                                        : editingAgency
                                            ? "Save Changes"
                                            : "Create Agency"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AgencyManagement;
