
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getSapReports } from "../services/sapReportService";
import { getBackendAgencyOrders } from "../services/agencyOrderService";

import type { SapReport } from "../types/sapReport.types";
import type { BackendAgencyOrder } from "../types/backendAgencyOrder.types";
import type { AgencyOrderReportRow } from "../types/agencyOrdersView.types";

import AgencyOrdersSection from "../components/agency-orders/AgencyOrdersSection";

function AgencyOrders() {
    const [searchParams, setSearchParams] = useSearchParams();

    const [orders, setOrders] = useState<BackendAgencyOrder[]>([]);
    const [reports, setReports] = useState<SapReport[]>([]);

    const [search, setSearch] = useState("");
    const [agencyFilter, setAgencyFilter] = useState("ALL");
    const [reportFilter, setReportFilter] = useState(
        searchParams.get("reportId") ?? "ALL",
    );

    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    // Load actual agency orders and SAP reports from backend.
    useEffect(() => {
        let active = true;

        async function loadData() {
            try {
                setLoading(true);
                setErrorMessage("");

                const [orderData, reportData] = await Promise.all([
                    getBackendAgencyOrders(),
                    getSapReports(),
                ]);

                if (!active) return;

                setOrders(orderData);
                setReports(reportData);
            } catch (error) {
                console.error("Failed to load Agency Orders:", error);

                if (active) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load agency orders.",
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadData();

        return () => {
            active = false;
        };
    }, []);

    // Show only SAP reports that have generated agency orders.
    const reportOptions = useMemo(() => {
        const reportIds = new Set(
            orders.map((order) => order.reportId),
        );

        return reports
            .filter((report) => reportIds.has(report.reportId))
            .sort(
                (a, b) =>
                    new Date(b.uploadedAt).getTime() -
                    new Date(a.uploadedAt).getTime(),
            );
    }, [orders, reports]);

    // Keep URL report selection and page filter synchronized.
    useEffect(() => {
        if (loading) return;

        const requestedReportId = searchParams.get("reportId");

        const requestedReport = reportOptions.find(
            (report) => report.reportId === requestedReportId,
        );

        const defaultReportId =
            requestedReport?.reportId ??
            reportOptions[0]?.reportId ??
            "ALL";

        setReportFilter(defaultReportId);

        if (defaultReportId === "ALL") {
            if (requestedReportId) {
                setSearchParams({}, { replace: true });
            }
        } else if (requestedReportId !== defaultReportId) {
            setSearchParams(
                { reportId: defaultReportId },
                { replace: true },
            );
        }
    }, [loading, reportOptions, searchParams, setSearchParams]);

    // Agency filter options come from backend orders.
    const agencies = useMemo(() => {
        const agencyMap = new Map<string, string>();

        for (const order of orders) {
            agencyMap.set(order.agencyId, order.agencyName);
        }

        return Array.from(agencyMap.entries())
            .map(([agencyId, agencyName]) => ({
                agencyId,
                agencyName,
            }))
            .sort((a, b) =>
                a.agencyName.localeCompare(b.agencyName),
            );
    }, [orders]);

    // Apply search and filters to backend orders.
    const filteredOrders = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return orders.filter((order) => {
            const matchesSearch = [
                order.orderId,
                order.reportId,
                order.agencyName,
                order.reportFileName,
            ]
                .join(" ")
                .toLowerCase()
                .includes(normalizedSearch);

            const matchesReport =
                reportFilter === "ALL" ||
                order.reportId === reportFilter;

            const matchesAgency =
                agencyFilter === "ALL" ||
                order.agencyId === agencyFilter;

            return (
                matchesSearch &&
                matchesReport &&
                matchesAgency
            );
        });
    }, [orders, search, reportFilter, agencyFilter]);

    // Convert nested backend orders into display rows.
    const buildReportRows = (
        reportId: string,
    ): AgencyOrderReportRow[] => {
        return filteredOrders
            .filter((order) => order.reportId === reportId)
            .flatMap((order) =>
                order.items.map((item) => ({
                    orderId: order.orderId,
                    reportId: order.reportId,
                    agencyId: order.agencyId,
                    agencyName: order.agencyName,
                    productId: item.productId,
                    productName: item.productName,
                    orderQuantity: item.requestedQty,
                    orderStatus: order.status,
                })),
            );
    };

    const getReportOrders = (reportId: string) =>
        filteredOrders.filter(
            (order) => order.reportId === reportId,
        );

    const displayedReports = useMemo(() => {
        if (reportFilter === "ALL") {
            return reportOptions;
        }

        return reportOptions.filter(
            (report) => report.reportId === reportFilter,
        );
    }, [reportOptions, reportFilter]);

    // Reset filters and select the latest available report.
    const clearFilters = () => {
        setSearch("");
        setAgencyFilter("ALL");

        const latestReportId =
            reportOptions[0]?.reportId ?? "ALL";

        setReportFilter(latestReportId);

        setSearchParams(
            latestReportId === "ALL"
                ? {}
                : { reportId: latestReportId },
            { replace: true },
        );
    };

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center bg-canvas">
                <p className="text-sm text-ink-2">
                    Loading agency orders...
                </p>
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="rounded-xl border border-line bg-surface p-5">
                <p className="font-semibold text-ink">
                    Unable to load Agency Orders
                </p>
                <p className="mt-1 text-sm text-ink-2">
                    {errorMessage}
                </p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="nx-themed space-y-6 bg-canvas text-ink">
            <div>
                <h1 className="text-2xl font-bold text-ink">
                    Agency Orders
                </h1>

                <p className="mt-1 text-sm text-ink-2">
                    Review agency orders generated from SAP Reports.
                </p>
            </div>

            <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            Search
                        </label>

                        <input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search order or agency..."
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            SAP Report
                        </label>

                        <select
                            value={reportFilter}
                            onChange={(event) => {
                                const value = event.target.value;

                                setReportFilter(value);

                                setSearchParams(
                                    value === "ALL"
                                        ? {}
                                        : { reportId: value },
                                    { replace: true },
                                );
                            }}
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        >
                            <option value="ALL">
                                All SAP Reports
                            </option>

                            {reportOptions.map((report) => (
                                <option
                                    key={report.reportId}
                                    value={report.reportId}
                                >
                                    {report.fileName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-2">
                            Agency
                        </label>

                        <select
                            value={agencyFilter}
                            onChange={(event) =>
                                setAgencyFilter(event.target.value)
                            }
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                        >
                            <option value="ALL">
                                All Agencies
                            </option>

                            {agencies.map((agency) => (
                                <option
                                    key={agency.agencyId}
                                    value={agency.agencyId}
                                >
                                    {agency.agencyName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-ink-2 underline-offset-4 hover:text-ink hover:underline"
                >
                    Clear filters
                </button>
            </section>

            <div className="space-y-6">
                {displayedReports.map((report) => {
                    const reportOrders = getReportOrders(
                        report.reportId,
                    );

                    const rows = buildReportRows(
                        report.reportId,
                    );

                    if (reportOrders.length === 0) {
                        return null;
                    }

                    return (
                        <AgencyOrdersSection
                            key={report.reportId}
                            reportId={report.reportId}
                            reportDate={new Date(
                                report.reportDate,
                            ).toLocaleDateString("en-GB")}
                            rows={rows}
                            orderCount={reportOrders.length}
                        />
                    );
                })}
            </div>

            {displayedReports.every(
                (report) =>
                    getReportOrders(report.reportId).length === 0,
            ) && (
                    <div className="rounded-xl border border-line bg-surface p-10 text-center">
                        <p className="font-semibold text-ink">
                            No agency orders found
                        </p>

                        <p className="mt-1 text-sm text-ink-2">
                            There are no backend orders matching the selected filters.
                        </p>
                    </div>
                )}

            <p className="text-xs text-ink-3">
                Order information is loaded from the backend. Stock availability
                and order confirmation are not currently provided by this page.
            </p>
        </div>
    );
}

export default AgencyOrders;
