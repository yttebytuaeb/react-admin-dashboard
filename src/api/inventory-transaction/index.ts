import api from '../../services/api';
import type { InventoryTransaction, StrapiResponse } from '../../types';

export const inventoryTransactionApi = {
  // Get all inventory transactions
  async getTransactions(params?: any): Promise<StrapiResponse<InventoryTransaction[]>> {
    const response = await api.get('/api/inventory-transactions', {
      params: {
        populate: '*',
        ...params
      }
    });
    return response.data;
  },

  // Create inventory transaction
  async createTransaction(data: {
    change_type: InventoryTransaction['attributes']['change_type'];
    quantity_change: number;
    reason?: string;
    variant: number;
  }): Promise<StrapiResponse<InventoryTransaction>> {
    const response = await api.post('/api/inventory-transactions', { data });
    return response.data;
  },

  // Get transactions by variant
  async getTransactionsByVariant(variantId: number): Promise<StrapiResponse<InventoryTransaction[]>> {
    const response = await api.get('/api/inventory-transactions', {
      params: {
        populate: '*',
        'filters[variant][id][$eq]': variantId
      }
    });
    return response.data;
  },
};