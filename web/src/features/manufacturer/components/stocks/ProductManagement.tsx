
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import type {
    Product,
    ProductUnitOfMeasure,
} from '../../../../shared/types/product.types';

import {
    createProduct,
    deactivateProduct,
    getAllProducts,
    restoreProduct,
    updateProduct,
    type ProductPayload,
} from '../../../../shared/services/productService';

import DraggableModal from './DraggableModal';

type ProductManagementProps = {
    onClose: () => void;
    onProductsChanged: () => Promise<void>;
};

const units: ProductUnitOfMeasure[] = [
    'UNIT',
    'PACK',
    'BOX',
    'CASE',
    'KG',
    'LITRE',
];

const emptyForm: ProductPayload = {
    productCode: '',
    productName: '',
    description: '',
    unitOfMeasure: 'UNIT',
    unitWeightKg: null,
};

export default function ProductManagement({
    onClose,
    onProductsChanged,
}: ProductManagementProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] =
        useState<Product | null>(null);

    const [form, setForm] = useState<ProductPayload>({ ...emptyForm });

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [showInactive, setShowInactive] = useState(true);

    // Load products from backend.
    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getAllProducts();
            setProducts(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load products.',
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial product loading.
    useEffect(() => {
        let cancelled = false;

        const fetchProducts = async () => {
            try {
                const data = await getAllProducts();

                if (!cancelled) {
                    setProducts(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load products.',
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchProducts();

        return () => {
            cancelled = true;
        };
    }, []);

    // Open create form.
    function openCreateForm() {
        setEditingProduct(null);
        setForm({ ...emptyForm });
        setError('');
        setMessage('');
        setShowForm(true);
    }

    // Open edit form.
    function openEditForm(product: Product) {
        setEditingProduct(product);

        setForm({
            productCode: product.productCode,
            productName: product.productName,
            description: product.description ?? '',
            unitOfMeasure: product.unitOfMeasure,
            unitWeightKg: product.unitWeightKg,
        });

        setError('');
        setMessage('');
        setShowForm(true);
    }

    // Update one form field.
    function updateField<K extends keyof ProductPayload>(
        field: K,
        value: ProductPayload[K],
    ) {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    }

    // Create or update a product.
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            setSaving(true);
            setError('');
            setMessage('');

            const payload: ProductPayload = {
                ...form,
                productCode: form.productCode.trim().toUpperCase(),
                productName: form.productName.trim(),
                description: form.description?.trim() || null,
            };

            if (editingProduct) {
                await updateProduct(editingProduct.productId, payload);
                setMessage('Product updated successfully.');
            } else {
                await createProduct(payload);
                setMessage('Product created successfully.');
            }

            setShowForm(false);
            setEditingProduct(null);
            setForm({ ...emptyForm });

            await loadProducts();
            await onProductsChanged();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to save product.',
            );
        } finally {
            setSaving(false);
        }
    }

    // Deactivate product instead of permanently deleting it.
    async function handleDeactivate(product: Product) {
        const confirmed = window.confirm(
            `Are you sure you want to remove "${product.productName}"?`,
        );

        if (!confirmed) return;

        try {
            setError('');
            setMessage('');

            await deactivateProduct(product.productId);

            setMessage('Product deactivated successfully.');

            await loadProducts();
            await onProductsChanged();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to remove product.',
            );
        }
    }

    // Restore inactive product.
    async function handleRestore(product: Product) {
        try {
            setError('');
            setMessage('');

            await restoreProduct(product.productId);

            setMessage('Product restored successfully.');

            await loadProducts();
            await onProductsChanged();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to restore product.',
            );
        }
    }

    const visibleProducts = products.filter(
        (product) => showInactive || product.isActive,
    );

    const activeCount = products.filter(
        (product) => product.isActive,
    ).length;

    const inactiveCount = products.length - activeCount;

    return (
        <DraggableModal
            isOpen={true}
            title="Product Management"
            description="Add, update and manage manufacturer products."
            onClose={onClose}
            saving={saving}
            widthClass="max-w-6xl"
        >
            <section className="nx-compat nx-themed space-y-5">

                {/* Error message */}
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Success message */}
                {message && (
                    <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {/* Add product button */}
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
                    >
                        + Add Product
                    </button>
                </div>

                {/* Product summary */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-200 bg-white p-4">
                        <p className="text-sm text-slate-500">
                            Total Products
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-slate-900">
                            {products.length}
                        </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-4">
                        <p className="text-sm text-slate-500">
                            Active Products
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-green-700">
                            {activeCount}
                        </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-4">
                        <p className="text-sm text-slate-500">
                            Inactive Products
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-slate-600">
                            {inactiveCount}
                        </p>
                    </div>
                </div>

                {/* Product list heading */}
                <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-slate-900">
                        Products
                    </h3>

                    <label className="flex items-center gap-2 text-sm text-slate-600">
                        <input
                            type="checkbox"
                            checked={showInactive}
                            onChange={(event) =>
                                setShowInactive(event.target.checked)
                            }
                            className="rounded border-slate-300"
                        />
                        Show inactive
                    </label>
                </div>

                {/* Products table */}
                {loading ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                        Loading products...
                    </div>
                ) : visibleProducts.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">
                        No products found.
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full min-w-[700px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Product</th>
                                    <th className="px-4 py-3">Code</th>
                                    <th className="px-4 py-3">Unit</th>
                                    <th className="px-4 py-3">Weight (kg)</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 bg-white">
                                {visibleProducts.map((product) => (
                                    <tr key={product.productId}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-900">
                                                {product.productName}
                                            </p>

                                            {product.description && (
                                                <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                                    {product.description}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                            {product.productCode}
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                            {product.unitOfMeasure}
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                            {product.unitWeightKg ?? '—'}
                                        </td>

                                        <td className="px-4 py-3">
                                            <span
                                                className={
                                                    product.isActive
                                                        ? 'rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700'
                                                        : 'rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600'
                                                }
                                            >
                                                {product.isActive
                                                    ? 'Active'
                                                    : 'Inactive'}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                {product.isActive ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditForm(product)
                                                            }
                                                            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void handleDeactivate(product)
                                                            }
                                                            className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                                                        >
                                                            Remove
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void handleRestore(product)
                                                        }
                                                        className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
                                                    >
                                                        Restore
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

                {/* Add / Edit product form */}
                {showForm && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
                        <div className="nx-compat nx-themed max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">

                            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                                <h3 className="font-semibold text-slate-900">
                                    {editingProduct
                                        ? 'Edit Product'
                                        : 'Add New Product'}
                                </h3>

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-md px-2 py-1 text-xl text-slate-500 hover:bg-slate-100"
                                    aria-label="Close"
                                >
                                    ×
                                </button>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="space-y-4 p-5"
                            >
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Product Code *
                                    </label>

                                    <input
                                        required
                                        maxLength={50}
                                        value={form.productCode}
                                        onChange={(event) =>
                                            updateField(
                                                'productCode',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="e.g. PRD-011"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Product Name *
                                    </label>

                                    <input
                                        required
                                        maxLength={150}
                                        value={form.productName}
                                        onChange={(event) =>
                                            updateField(
                                                'productName',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Enter product name"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Description
                                    </label>

                                    <textarea
                                        rows={3}
                                        value={form.description ?? ''}
                                        onChange={(event) =>
                                            updateField(
                                                'description',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Optional product description"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Unit of Measure *
                                        </label>

                                        <select
                                            value={form.unitOfMeasure}
                                            onChange={(event) =>
                                                updateField(
                                                    'unitOfMeasure',
                                                    event.target.value as ProductUnitOfMeasure,
                                                )
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
                                        >
                                            {units.map((unit) => (
                                                <option
                                                    key={unit}
                                                    value={unit}
                                                >
                                                    {unit}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Unit Weight (kg)
                                        </label>

                                        <input
                                            type="number"
                                            min="0.001"
                                            step="0.001"
                                            value={form.unitWeightKg ?? ''}
                                            onChange={(event) =>
                                                updateField(
                                                    'unitWeightKg',
                                                    event.target.value === ''
                                                        ? null
                                                        : Number(event.target.value),
                                                )
                                            }
                                            placeholder="Optional"
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        disabled={saving}
                                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : editingProduct
                                                ? 'Save Changes'
                                                : 'Create Product'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </section>
        </DraggableModal>
    );
}
