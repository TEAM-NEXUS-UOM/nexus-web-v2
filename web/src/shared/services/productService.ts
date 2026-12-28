import type { Product } from "../types/product.types";
import { mockProducts } from "../mock/products";

export async function getAllProducts(): Promise<Product[]> {
  return mockProducts;
}

export async function getProductById(
  productId: string
): Promise<Product | undefined> {
  return mockProducts.find(
    (product) => product.productId === productId
  );
}

export async function getActiveProducts(): Promise<Product[]> {
  return mockProducts.filter(
    (product) => product.isActive
  );
}