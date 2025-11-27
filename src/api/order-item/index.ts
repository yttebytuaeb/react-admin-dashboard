import api from '../../services/api';
import type { OrderItem, StrapiResponse } from '../../types';

export const orderItemApi = {
  async getOrderItems(params?: any): Promise<StrapiResponse<OrderItem[]>> {
    const response = await api.get('/api/order-items', {
      params: {
        populate: '*',
        ...params
      }
    });
    return response.data;
  },

  async createOrderItem(data: any): Promise<StrapiResponse<OrderItem>> {
    const response = await api.post('/api/order-items', { data });
    return response.data;
  },
};