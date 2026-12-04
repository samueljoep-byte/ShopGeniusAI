
import api from "./api";

// Get all products with optional filters
export async function getProducts(params = {}) {
  const response = await api.get("/products", { params });
  return response.data;
}

// Get one product
export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);
  return response.data;
}

// Create product
export async function createProduct(productData) {
  const response = await api.post("/products", productData);
  return response.data;
}

// Update product
export async function updateProduct(id, productData) {
  const response = await api.put(`/products/${id}`, productData);
  return response.data;
}

// Delete product
export async function deleteProduct(id) {
  const response = await api.delete(`/products/${id}`);
  return response.data;
}

// Add missing demo products (does not replace the catalogue)
export async function bulkImportProducts() {
  const response = await api.post("/products/bulk-import");
  return response.data;
}

// Repair product image fields
export async function repairProductImages({ limit = 30, page = 1 } = {}) {
  const response = await api.post("/products/images/repair", null, {
    params: { dryRun: false, limit, page }
  });
  return response.data;
}

// Sync verified specifications and image metadata
export async function syncCatalogueSpecifications() {
  const response = await api.post("/products/specifications/sync");
  return response.data;
}
