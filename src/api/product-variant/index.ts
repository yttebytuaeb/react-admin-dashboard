// api/product-variants/index.ts
import api from '../../services/api';
import type { ProductVariant, StrapiResponse } from '../../types';

export const productVariantApi = {
  // Get all variants with proper Strapi v4 populate syntax
  async getVariants(params?: any): Promise<StrapiResponse<ProductVariant[]>> {
    const response = await api.get('/api/product-variants', {
      params: {
        populate: {
          product: {
            populate: ['category', 'images']
          }
        },
        ...params
      }
    });
    return response.data;
  },

  // Get variant by ID
  async getVariantById(id: number): Promise<StrapiResponse<ProductVariant>> {
    const response = await api.get(`/api/product-variants/${id}`, {
      params: {
        populate: {
          product: {
            populate: ['category', 'images']
          }
        }
      }
    });
    return response.data;
  },

  // Update variant stock
  async updateStock(id: string | number, stock_quantity: number): Promise<StrapiResponse<ProductVariant>> {
    const response = await api.put(`/api/product-variants/${id}`, {
      data: { stock_quantity }
    });
    return response.data;
  },

  // Get low stock variants
  async getLowStockVariants(threshold?: number): Promise<StrapiResponse<ProductVariant[]>> {
    const response = await api.get('/api/product-variants', {
      params: {
        populate: {
          product: {
            populate: ['category', 'images']
          }
        },
        filters: {
          stock_quantity: {
            $lte: threshold || 10
          }
        }
      }
    });
    return response.data;
  },

  // Create new variant
  async createVariant(data: {
    product: number;
    size: string;
    color: string;
    stock_quantity: number;
    reserved_quantity?: number;
    available_quantity?: number;
    barcode?: string;
    cost_price?: number;
  }): Promise<StrapiResponse<ProductVariant>> {
    const response = await api.post('/api/product-variants', {
      data: {
        ...data,
        reserved_quantity: data.reserved_quantity || 0,
        available_quantity: data.available_quantity || data.stock_quantity
      }
    });
    return response.data;
  },

  // Update variant
  async updateVariant(id: string | number, data: Partial<{
    size: string;
    color: string;
    stock_quantity: number;
    reserved_quantity: number;
    available_quantity: number;
    barcode: string;
    cost_price: number;
  }>): Promise<StrapiResponse<ProductVariant>> {
    const response = await api.put(`/api/product-variants/${id}`, {
      data
    });
    return response.data;
  },

  // Delete variant
  async deleteVariant(id: string | number): Promise<void> {
    await api.delete(`/api/product-variants/${id}`);
  },

  // Get variants for a specific product
  async getVariantsByProduct(productId: number): Promise<StrapiResponse<ProductVariant[]>> {
    const response = await api.get('/api/product-variants', {
      params: {
        filters: {
          product: {
            id: {
              $eq: productId
            }
          }
        },
        populate: {
          product: {
            populate: ['category', 'images']
          }
        }
      }
    });
    return response.data;
  }
};