import api from '../../services/api';
import type { Category, StrapiResponse } from '../../types';

export const categoryApi = {
  // Get all categories
  async getCategories(params?: any): Promise<StrapiResponse<Category[]>> {
    const response = await api.get('/api/categories', { params });
    return response.data;
  },

  // Get category by ID
  async getCategoryById(id: number | string): Promise<StrapiResponse<Category>> {
    const response = await api.get(`/api/categories/${id}`);
    return response.data;
  },

  // Create category
  async createCategory(data: { name: string; description?: string; is_active?: boolean }): Promise<StrapiResponse<Category>> {
    const response = await api.post('/api/categories', { data });
    return response.data;
  },

  // Update category
  async updateCategory(id: number | string, data: { name?: string; description?: string; is_active?: boolean }): Promise<StrapiResponse<Category>> {
    const response = await api.put(`/api/categories/${id}`, { data });
    return response.data;
  },

  // Delete category
  async deleteCategory(id: number | string): Promise<void> {
    await api.delete(`/api/categories/${id}`);
  }
};