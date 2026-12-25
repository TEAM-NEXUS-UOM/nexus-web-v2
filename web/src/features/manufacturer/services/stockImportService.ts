
import * as XLSX from "xlsx";

import type { ManufacturerStock } from "../types/manufacturerStock.types";
import { apiRequest } from "../../../shared/services/api";

import {
    StockImportError,
    type StockImportRow,
    type StockImportResult,
} from "../types/stockImport.types";

const STOCK_IMPORT_ENDPOINT = "/api/manufacturer/stock/import";

const normalizeHeader = (value: unknown): string =>
    String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/[_-]/g, " ")
        .replace(/\s+/g, " ");

export async function parseStockExcelFile(
    file: File,
    stocks: ManufacturerStock[]
): Promise<StockImportRow[]> {
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["xlsx", "xls", "csv"].includes(extension ?? "")) {
        throw new Error(
            "Please upload an Excel file (.xlsx, .xls) or CSV file."
        );
    }

    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: false,
    });

    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
        throw new Error("The uploaded file does not contain a worksheet.");
    }

    const worksheet = workbook.Sheets[firstSheetName];

    const data: unknown[][] = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: "",
        raw: false,
    });

    if (data.length < 2) {
        throw new Error(
            "The worksheet must contain a header row and at least one product row."
        );
    }

    const headers = data[0].map(normalizeHeader);

    const productCodeIndex = headers.findIndex(
        (header) =>
            header === "product code" ||
            header === "productcode"
    );

    const quantityIndex = headers.findIndex(
        (header) =>
            header === "quantity received" ||
            header === "quantity" ||
            header === "qty received"
    );

    if (productCodeIndex === -1 || quantityIndex === -1) {
        throw new Error(
            'The worksheet must contain "Product Code" and "Quantity Received" columns.'
        );
    }

    const stockMap = new Map(
        stocks.map((stock) => [
            stock.productCode.trim().toLowerCase(),
            stock,
        ])
    );

    const seenCodes = new Set<string>();
    const parsedRows: StockImportRow[] = [];

    data.slice(1).forEach((row, index) => {
        const productCode = String(
            row[productCodeIndex] ?? ""
        ).trim();

        const quantityValue = String(
            row[quantityIndex] ?? ""
        ).trim();

        // Ignore completely empty rows.
        if (!productCode && !quantityValue) return;

        const normalizedCode = productCode.toLowerCase();
        const quantity = Number(quantityValue);

        let error: string | undefined;
        let product: ManufacturerStock | undefined;

        if (!productCode) {
            error = "Product Code is required.";
        } else if (!quantityValue) {
            error = "Quantity Received is required.";
        } else if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            error = "Quantity must be a positive whole number.";
        } else if (seenCodes.has(normalizedCode)) {
            error = "Duplicate Product Code in this worksheet.";
        } else {
            product = stockMap.get(normalizedCode);

            if (!product) {
                error = "Product Code does not match an active product.";
            }
        }

        seenCodes.add(normalizedCode);

        parsedRows.push({
            rowNumber: index + 2,
            productCode,
            quantity,
            product,
            error,
        });
    });

    if (parsedRows.length === 0) {
        throw new Error("No product rows were found in the worksheet.");
    }

    return parsedRows;
}

// Import all rows in one backend transaction.
export async function importStockRows(
    rows: StockImportRow[],
    _warehouseId: string | undefined,
    fileName: string,
    note: string
): Promise<StockImportResult> {
    const invalidRows = rows.filter(
        (row) => row.error || !row.product
    );

    if (rows.length === 0) {
        throw new StockImportError("There are no stock rows to import.");
    }

    if (invalidRows.length > 0) {
        throw new StockImportError(
            "Please correct all invalid rows before importing."
        );
    }

    try {
        return await apiRequest<StockImportResult>(
            STOCK_IMPORT_ENDPOINT,
            {
                method: "POST",
                body: JSON.stringify({
                    items: rows.map((row) => ({
                        productId: row.product!.productId,
                        quantity: row.quantity,
                    })),
                    fileName,
                    note: note.trim() || null,
                }),
            }
        );
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to import stock.";

        throw new StockImportError(message);
    }
}
