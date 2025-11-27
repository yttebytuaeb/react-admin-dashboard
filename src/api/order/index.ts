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
  async getOrderById(id: string | number): Promise<StrapiResponse<Order>> {
    const response = await api.get(`/api/orders/${id}`, {
      params: {
        populate: {
          customer: {
            populate: '*'
          },
          order_items: {
            populate: {
              product_variant: {
                populate: {
                  product: {
                    populate: ['images']
                  }
                }
              }
            }
          }
        }
      }
    });
    return response.data;
  },

  // Create order
  // In orderApi - createOrder method
  async createOrder(data: any): Promise<StrapiResponse<Order>> {
    // Ensure shipping_address is properly formatted
    const orderData = {
      data: {
        ...data,
        shipping_address: typeof data.shipping_address === 'string'
          ? JSON.parse(data.shipping_address)
          : data.shipping_address,
        customer: data.customer ? { connect: [{ id: data.customer }] } : undefined,
        order_items: data.order_items ? {
          create: data.order_items.map((item: any) => ({
            product_variant: item.product_variant ? { connect: [{ id: item.product_variant }] } : undefined,
            quantity: item.quantity,
            unit_price: item.unit_price,
            total_price: item.total_price,
            product_name: item.product_name || `Product ${item.product_variant}`
          }))
        } : undefined
      }
    };

    console.log('📦 Creating order with data:', orderData);

    const response = await api.post('/api/orders', orderData);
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