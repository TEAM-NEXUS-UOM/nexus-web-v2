
import { useCallback, useEffect, useState } from "react";

import {
    generateAgencyOrders,
    getSapReports,
    importSapReport,
} from "../services/sapReportService";
import { getManagementAgencyOrders } from "../services/agencyOrderManagementService";

import type { SapReport } from "../types/sapReport.types";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

function useSapRequirements() {
    const { notify } = useManufacturerNotification();

    const [reports, setReports] = useState<SapReport[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [reportDate, setReportDate] = useState(
        // Local date. toISOString() is UTC and gives yesterday before 05:30 here.
        new Date().toLocaleDateString("en-CA"),
    );
    const [selectedReportId, setSelectedReportId] = useState("");

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [uploadModalOpen, setUploadModalOpen] = useState(false);

    // IDs of reports that already have agency orders.
    const [generatedReportIds, setGeneratedReportIds] =
        useState<Set<string>>(new Set());

    // Load SAP reports and agency orders from the backend.
    const loadReports = useCallback(async () => {
        const [reportList, orderList] = await Promise.all([
            getSapReports(),
            getManagementAgencyOrders(),
        ]);

        setReports(reportList);
        setGeneratedReportIds(
            new Set(orderList.map((order) => order.reportId)),
        );

        return reportList;
    }, []);

    // Initial loading.
    useEffect(() => {
        let active = true;

        async function loadData() {
            try {
                await loadReports();
            } catch (error) {
                console.error("Failed to load SAP requirements:", error);

                if (active) {
                    notify({
                        type: "error",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Failed to load SAP requirements.",
                    });
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadData();

        return () => {
            active = false;
        };
    }, [loadReports, notify]);

    // Validate the selected Excel file.
    const handleFileSelect = (file: File | null) => {
        if (!file) {
            setSelectedFile(null);
            return;
        }

        if (!file.name.toLowerCase().endsWith(".xlsx")) {
            setSelectedFile(null);

            notify({
                type: "error",
                message: "Please select a valid Excel file (.xlsx).",
            });

            return;
        }

        setSelectedFile(file);
    };

    // Upload Excel file.
    const handleUpload = async () => {
        if (!selectedFile) {
            notify({
                type: "error",
                message: "Please select an Excel file first.",
            });
            return;
        }

        if (!reportDate) {
            notify({
                type: "error",
                message: "Please select the SAP report date.",
            });
            return;
        }

        try {
            setUploading(true);

            const response = await importSapReport(
                selectedFile,
                reportDate,
            );

            await loadReports();

            setSelectedReportId(response.reportId);
            setSelectedFile(null);
            setUploadModalOpen(false);

            notify({
                type: "success",
                message: `SAP report imported successfully. ${response.importedItems} items from ${response.agencyCount} agencies.`,
            });
        } catch (error) {
            console.error("SAP report import failed:", error);

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to import SAP report.",
            });
        } finally {
            setUploading(false);
        }
    };

    // Generate agency orders.
    const handleGenerateOrders = async () => {
        if (!selectedReportId) {
            notify({
                type: "error",
                message: "Please select a SAP report first.",
            });
            return;
        }

        const selectedReport = reports.find(
            (report) => report.reportId === selectedReportId,
        );

        if (!selectedReport) {
            notify({
                type: "error",
                message: "Selected SAP report could not be found.",
            });
            return;
        }

        if (selectedReport.items.length === 0) {
            notify({
                type: "error",
                message: "This SAP report has no imported items.",
            });
            return;
        }

        try {
            setGenerating(true);

            // Re-check: another tab or user may have generated them already.
            const existingOrders = await getManagementAgencyOrders();

            if (
                existingOrders.some(
                    (order) => order.reportId === selectedReportId,
                )
            ) {
                setGeneratedReportIds(
                    new Set(existingOrders.map((order) => order.reportId)),
                );

                notify({
                    type: "info",
                    message: "Agency orders already exist for this report.",
                });

                return selectedReportId;
            }

            await generateAgencyOrders(selectedReportId);

            setGeneratedReportIds((previous) =>
                new Set(previous).add(selectedReportId),
            );

            notify({
                type: "success",
                message: "Agency orders generated successfully.",
            });

            // A failed refresh must not look like a failed generation.
            await loadReports().catch((error) =>
                console.error("Failed to refresh SAP reports:", error),
            );

            return selectedReportId;
        } catch (error) {
            console.error("Agency order generation failed:", error);

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to generate agency orders.",
            });

            return null;
        } finally {
            setGenerating(false);
        }
    };

    const selectedReport = reports.find(
        (report) => report.reportId === selectedReportId,
    );

    const getStatusStyle = (): string => {
        return "bg-transparent text-inherit border-0 shadow-none font-normal";
    };

    return {
        reports,
        selectedFile,
        setSelectedFile,
        reportDate,
        setReportDate,
        selectedReportId,
        setSelectedReportId,
        selectedReport,
        generatedReportIds,
        loading,
        uploading,
        generating,
        uploadModalOpen,
        setUploadModalOpen,
        handleFileSelect,
        handleUpload,
        handleGenerateOrders,
        getStatusStyle,
        loadReports,
    };
}

export default useSapRequirements;
