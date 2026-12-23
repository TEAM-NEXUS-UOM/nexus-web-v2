import * as XLSX from "xlsx";

import type { Product } from "../../../shared/types/product.types";
import type { InventoryItem } from "../../../shared/types/inventoryItem.types";

import {
    getInventory,
    createInventoryItem,
    receiveStock,
} from "../../../shared/services/inventoryItemService";

import { createStockMovement } from "./stockMovementService";

import {
    StockImportError,
    type StockImportRow,
    type StockImportResult,
} from "../types/stockImport.types";

const normalizeHeader = (value: unknown): string =>
    String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/[_-]/g, " ")
        .replace(/\s+/g, " ");

export async function parseStockExcelFile(
    file: File,
    products: Product[]
): Promise<StockImportRow[]> {
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["xlsx", "xls", "csv"].includes(extension ?? "")) {
        throw new Error(
            "Please upload an Excel file (.xlsx, .xls) or CSV file."
        );
    }

    const activeProducts = products.filter(
        (product) => product.isActive
    );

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

    const productMap = new Map(
        activeProducts.map((product) => [
            product.productCode.trim().toLowerCase(),
            product,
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
        let product: Product | undefined;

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
            product = productMap.get(normalizedCode);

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

export async function importStockRows(
    rows: StockImportRow[],
    warehouseId: string | undefined,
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

    let savedCount = 0;

    try {
        // Get the latest inventory before applying stock changes.
        const currentInventory = await getInventory();

        const inventoryByProduct = new Map<string, InventoryItem>(
            currentInventory.map((item) => [
                item.productId,
                item,
            ])
        );

        const productsWithoutInventory = rows.filter(
            (row) =>
                row.product &&
                !inventoryByProduct.has(row.product.productId)
        );

        if (productsWithoutInventory.length > 0 && !warehouseId) {
            throw new Error(
                "No warehouse is available to create new inventory records."
            );
        }

        for (const row of rows) {
            const product = row.product!;

            const existingItem = inventoryByProduct.get(
                product.productId
            );

            let updatedItem: InventoryItem;

            if (existingItem) {
                // Add received quantity to the current stock.
                updatedItem = await receiveStock(
                    existingItem.inventoryItemId,
                    row.quantity
                );
            } else {
                updatedItem = await createInventoryItem({
                    warehouseId: warehouseId!,
                    productId: product.productId,
                    quantityOnHand: row.quantity,
                    reorderLevel: 0,
                });
            }

            inventoryByProduct.set(
                product.productId,
                updatedItem
            );

            await createStockMovement({
                productId: product.productId,
                performedBy: "MANUFACTURING_ADMIN",
                movementType: "STOCK_IN",
                quantity: row.quantity,
                referenceType: "INVENTORY",
                referenceId: updatedItem.inventoryItemId,
                note:
                    note.trim() ||
                    `Excel stock import: ${fileName}`,
            });

            savedCount += 1;
        }

        return {
            savedCount,
            totalQuantity: rows.reduce(
                (total, row) => total + row.quantity,
                0
            ),
        };
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to import stock.";

        throw new StockImportError(message, savedCount);
    }
}
