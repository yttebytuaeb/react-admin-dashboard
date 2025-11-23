import api from '../../services/api';
import type { Order, StrapiResponse } from '../../types';

export const orderApi = {
  // Get all orders with filters and pagination
  async getOrders(params?: any): Promise<StrapiResponse<Order[]>> {
    const response = await api.get('/api/orders', {
      params: {
        populate: '*',
        ...params
      }
    });
    return response.data;
  },

  // Get order by ID
  async getOrderById(id: number): Promise<StrapiResponse<Order>> {
    const response = await api.get(`/api/orders/${id}`, {
      params: { populate: '*' }
    });
    return response.data;
  },

  // Create order
  async createOrder(data: any): Promise<StrapiResponse<Order>> {
    const response = await api.post('/api/orders', { data });
    return response.data;
  },

  // Update order
  async updateOrder(id: number, data: Partial<Order['attributes']>): Promise<StrapiResponse<Order>> {
    const response = await api.put(`/api/orders/${id}`, { data });
    return response.data;
  },

  // Update order status
   async updateOrderStatus(id: number, payment_status: string): Promise<StrapiResponse<Order>> {
    const response = await api.put(`/api/orders/${id}`, {
      data: { payment_status }
    });
    return response.data;
  },

  // Get orders by customer
  async getOrdersByCustomer(customerId: number): Promise<StrapiResponse<Order[]>> {
    const response = await api.get('/api/orders', {
      params: {
        'filters[customer][id][$eq]': customerId,
        'sort': 'createdAt:desc',
        'populate': '*'
      }
    });
    return response.data;
  },
  // Add to orderApi
async searchOrders(query: string): Promise<StrapiResponse<Order[]>> {
  const response = await api.get('/api/orders', {
    params: {
      populate: '*',
      'filters[$or][0][order_number][$containsi]': query,
      'filters[$or][1][customer][email][$containsi]': query,
      'filters[$or][2][customer][first_name][$containsi]': query,
      'filters[$or][3][customer][last_name][$containsi]': query
    }
  });
  return response.data;
},

async getOrdersByStatus(status: Order['attributes']['payment_status']): Promise<StrapiResponse<Order[]>> {
  const response = await api.get('/api/orders', {
    params: {
      populate: '*',
      'filters[payment_status][$eq]': status
    }
  });
  return response.data;
}

};