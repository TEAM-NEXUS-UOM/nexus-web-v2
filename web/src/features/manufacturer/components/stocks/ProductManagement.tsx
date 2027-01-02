import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import type { Product, ProductUnitOfMeasure } from '../../../../shared/types/product.types';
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

const units: ProductUnitOfMeasure[] = ['UNIT', 'PACK', 'BOX', 'CASE', 'KG', 'LITRE'];

const emptyForm: ProductPayload = {
    productCode: '',
    productName: '',
    description: '',
    unitOfMeasure: 'UNIT',
    unitWeightKg: null,
};

// Theme tokens follow light and dark mode automatically.
const input = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none placeholder:text-ink-3 focus:border-brand';
const label = 'mb-1 block text-sm font-medium text-ink-2';
const primary = 'rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60';
const secondary = 'rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink-2 hover:bg-subtle disabled:opacity-60';

const errorText = (err: unknown, fallback: string) =>
    err instanceof Error ? err.message : fallback;

export default function ProductManagement({ onClose, onProductsChanged }: ProductManagementProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [form, setForm] = useState<ProductPayload>({ ...emptyForm });
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [showInactive, setShowInactive] = useState(true);

    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            setProducts(await getAllProducts());
        } catch (err) {
            setError(errorText(err, 'Unable to load products.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;

        getAllProducts()
            .then((data) => {
                if (!cancelled) setProducts(data);
            })
            .catch((err: unknown) => {
                if (!cancelled) setError(errorText(err, 'Unable to load products.'));
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    function openForm(product: Product | null) {
        setEditingProduct(product);
        setForm(product
            ? {
                productCode: product.productCode,
                productName: product.productName,
                description: product.description ?? '',
                unitOfMeasure: product.unitOfMeasure,
                unitWeightKg: product.unitWeightKg,
            }
            : { ...emptyForm });
        setError('');
        setMessage('');
        setShowForm(true);
    }

    function updateField<K extends keyof ProductPayload>(field: K, value: ProductPayload[K]) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    async function refresh() {
        await loadProducts();
        await onProductsChanged();
    }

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
            await refresh();
        } catch (err) {
            setError(errorText(err, 'Unable to save product.'));
        } finally {
            setSaving(false);
        }
    }

    async function changeStatus(product: Product) {
        if (product.isActive && !window.confirm(`Are you sure you want to remove "${product.productName}"?`)) {
            return;
        }

        try {
            setError('');
            setMessage('');

            if (product.isActive) {
                await deactivateProduct(product.productId);
                setMessage('Product deactivated successfully.');
            } else {
                await restoreProduct(product.productId);
                setMessage('Product restored successfully.');
            }

            await refresh();
        } catch (err) {
            setError(errorText(err, product.isActive ? 'Unable to remove product.' : 'Unable to restore product.'));
        }
    }

    const visibleProducts = products.filter((product) => showInactive || product.isActive);
    const activeCount = products.filter((product) => product.isActive).length;
    const counts = [
        ['Total products', products.length],
        ['Active products', activeCount],
        ['Inactive products', products.length - activeCount],
    ] as const;

    return (
        <DraggableModal
            isOpen={true}
            title="Product Management"
            description="Add, update and manage manufacturer products."
            onClose={onClose}
            saving={saving}
            widthClass="max-w-6xl"
        >
            <section className="space-y-5 p-6 text-ink">
                {error && <p role="alert" className="text-sm text-bad">{error}</p>}
                {message && <p role="status" className="text-sm text-ok">{message}</p>}

                <div className="flex justify-end">
                    <button type="button" onClick={() => openForm(null)} className={primary}>
                        + Add Product
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {counts.map(([title, value]) => (
                        <div key={title} className="rounded-lg border border-line bg-surface p-4">
                            <p className="text-sm text-ink-3">{title}</p>
                            <p className="mt-1 text-2xl font-semibold text-ink">{value}</p>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-ink">Products</h3>
                    <label className="flex items-center gap-2 text-sm text-ink-2">
                        <input
                            type="checkbox"
                            checked={showInactive}
                            onChange={(event) => setShowInactive(event.target.checked)}
                        />
                        Show inactive
                    </label>
                </div>

                {loading ? (
                    <p className="py-10 text-center text-sm text-ink-3">Loading products...</p>
                ) : visibleProducts.length === 0 ? (
                    <p className="py-10 text-center text-sm text-ink-3">No products found.</p>
                ) : (
                    <div className="overflow-x-auto rounded-lg border border-line">
                        <table className="w-full min-w-[700px] text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3">
                            <thead className="border-b border-line text-ink-3">
                                <tr>
                                    <th>Product</th>
                                    <th>Code</th>
                                    <th>Unit</th>
                                    <th>Weight (kg)</th>
                                    <th>Status</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line text-ink-2">
                                {visibleProducts.map((product) => (
                                    <tr key={product.productId}>
                                        <td>
                                            <p className="font-medium text-ink">{product.productName}</p>
                                            {product.description && (
                                                <p className="mt-1 max-w-xs truncate text-xs text-ink-3">{product.description}</p>
                                            )}
                                        </td>
                                        <td>{product.productCode}</td>
                                        <td>{product.unitOfMeasure}</td>
                                        <td>{product.unitWeightKg ?? '—'}</td>
                                        <td className={product.isActive ? 'text-ok' : 'text-ink-3'}>
                                            {product.isActive ? 'Active' : 'Inactive'}
                                        </td>
                                        <td>
                                            <div className="flex justify-end gap-2">
                                                {product.isActive && (
                                                    <button type="button" onClick={() => openForm(product)} className={secondary}>
                                                        Edit
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => void changeStatus(product)}
                                                    className={`${secondary} ${product.isActive ? '!text-bad' : ''}`}
                                                >
                                                    {product.isActive ? 'Remove' : 'Restore'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {showForm && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
                        <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-line bg-surface shadow-xl">
                            <div className="flex items-center justify-between border-b border-line px-6 py-4">
                                <h3 className="font-semibold text-ink">
                                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                                </h3>
                                <button type="button" onClick={() => setShowForm(false)} className={secondary} aria-label="Close">
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4 p-6">
                                {error && <p role="alert" className="text-sm text-bad">{error}</p>}

                                <label className={label}>
                                    Product Code *
                                    <input required maxLength={50} value={form.productCode} placeholder="e.g. PRD-011" className={`${input} mt-1`}
                                        onChange={(event) => updateField('productCode', event.target.value)} />
                                </label>

                                <label className={label}>
                                    Product Name *
                                    <input required maxLength={150} value={form.productName} placeholder="Enter product name" className={`${input} mt-1`}
                                        onChange={(event) => updateField('productName', event.target.value)} />
                                </label>

                                <label className={label}>
                                    Description
                                    <textarea rows={3} value={form.description ?? ''} placeholder="Optional product description" className={`${input} mt-1`}
                                        onChange={(event) => updateField('description', event.target.value)} />
                                </label>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <label className={label}>
                                        Unit of Measure *
                                        <select value={form.unitOfMeasure} className={`${input} mt-1`}
                                            onChange={(event) => updateField('unitOfMeasure', event.target.value as ProductUnitOfMeasure)}>
                                            {units.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
                                        </select>
                                    </label>

                                    <label className={label}>
                                        Unit Weight (kg)
                                        <input type="number" min="0.001" step="0.001" value={form.unitWeightKg ?? ''} placeholder="Optional" className={`${input} mt-1`}
                                            onChange={(event) => updateField('unitWeightKg', event.target.value === '' ? null : Number(event.target.value))} />
                                    </label>
                                </div>

                                <div className="flex justify-end gap-3 border-t border-line pt-4">
                                    <button type="button" onClick={() => setShowForm(false)} disabled={saving} className={secondary}>
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={saving} className={primary}>
                                        {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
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