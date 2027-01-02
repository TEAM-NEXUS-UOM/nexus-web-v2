
import type { Product } from '../types/product.types';
import { apiRequest } from './api';

export type ProductPayload = {
  productCode: string;
  productName: string;
  description: string | null;
  unitOfMeasure: Product['unitOfMeasure'];
  unitWeightKg: number | null;
};

const PRODUCTS_ENDPOINT = '/api/manufacturer/products';

// Retrieve all products, including inactive products.
export async function getAllProducts(): Promise<Product[]> {
  return apiRequest<Product[]>(PRODUCTS_ENDPOINT);
}

// Retrieve one product by ID.
export async function getProductById(
  productId: string,
): Promise<Product | undefined> {
  const products = await getAllProducts();

  return products.find(
    (product) => product.productId === productId,
  );
}

// Retrieve active products only.
export async function getActiveProducts(): Promise<Product[]> {
  const products = await getAllProducts();

  return products.filter((product) => product.isActive);
}

// Create a product.
export async function createProduct(
  payload: ProductPayload,
): Promise<Product> {
  return apiRequest<Product>(PRODUCTS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Update an existing product.
export async function updateProduct(
  productId: string,
  payload: ProductPayload,
): Promise<Product> {
  return apiRequest<Product>(`${PRODUCTS_ENDPOINT}/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// Deactivate a product.
export async function deactivateProduct(
  productId: string,
): Promise<Product> {
  return apiRequest<Product>(`${PRODUCTS_ENDPOINT}/${productId}`, {
    method: 'DELETE',
  });
}

// Restore an inactive product.
export async function restoreProduct(
  productId: string,
): Promise<Product> {
  return apiRequest<Product>(
    `${PRODUCTS_ENDPOINT}/${productId}/restore`,
    { method: 'PATCH' },
  );
}
