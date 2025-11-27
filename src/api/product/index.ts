// api/product/index.ts
import api from '../../services/api';
import type { Product, StrapiResponse, ProductInput } from '../../types';

export const productApi = {
  async getProducts(params?: any): Promise<StrapiResponse<Product[]>> {
    try {
      const response = await api.get('/api/products', {
        params: {
          populate: '*',
          ...params
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('API Error - getProducts:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Failed to fetch products');
    }
  },

  async getProductById(id: string | number): Promise<StrapiResponse<Product>> {
    try {
      const response = await api.get(`/api/products/${id}`, {
        params: {
          populate: '*'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error(`API Error - getProductById ${id}:`, error.response?.data || error.message);
      if (error.response?.status === 404) {
        throw new Error('Product not found');
      }
      throw new Error(error.response?.data?.error?.message || 'Failed to fetch product');
    }
  },

  async createProduct(data: ProductInput): Promise<StrapiResponse<Product>> {
    try {
      const response = await api.post('/api/products', { data });
      return response.data;
    } catch (error: any) {
      console.error('API Error - createProduct:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Failed to create product');
    }
  },

  async updateProduct(id: string | number, data: Partial<ProductInput>): Promise<StrapiResponse<Product>> {
    try {
      const response = await api.put(`/api/products/${id}`, { data });
      return response.data;
    } catch (error: any) {
      console.error(`API Error - updateProduct ${id}:`, error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Failed to update product');
    }
  },

  async deleteProduct(id: string | number): Promise<void> {
    try {
      await api.delete(`/api/products/${id}`);
    } catch (error: any) {
      console.error(`API Error - deleteProduct ${id}:`, error.response?.data || error.message);
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to delete products');
      }
      if (error.response?.status === 404) {
        throw new Error('Product not found');
      }
      throw new Error(error.response?.data?.error?.message || 'Failed to delete product');
    }
  },

  // Get low stock products
  async getLowStockProducts(threshold?: number): Promise<StrapiResponse<Product[]>> {
    const response = await api.get('/api/products', {
      params: {
        populate: '*',
        'filters[low_stock_threshold][$lte]': threshold || 10
      }
    });
    return response.data;
  },

  async searchProducts(query: string): Promise<StrapiResponse<Product[]>> {
    const response = await api.get('/api/products', {
      params: {
        populate: '*',
        'filters[$or][0][name][$containsi]': query,
        'filters[$or][1][sku][$containsi]': query,
        'filters[$or][2][description][$containsi]': query
      }
    });
    return response.data;
  },

  async getProductsByCategory(categoryId: number): Promise<StrapiResponse<Product[]>> {
    const response = await api.get('/api/products', {
      params: {
        populate: '*',
        'filters[category][id][$eq]': categoryId
      }
    });
    return response.data;
  }
};