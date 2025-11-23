import api from '../../services/api';

export const dashboardApi = {
  async getOverview(period: string = '30d') {
    // Mock data - replace with actual API call
    return {
      revenue: 24580,
      orders: 1428,
      products: 156,
      customers: 892,
      trends: {
        revenue: 12.5,
        orders: 8.2,
        products: -2.3,
        customers: 5.7
      }
    };
  },

  async getRecentOrders(limit: number = 5) {
    const response = await api.get('/api/orders', {
      params: {
        'sort': 'createdAt:desc',
        'pagination[limit]': limit,
        'populate': 'customer'
      }
    });
    return response.data;
  },

  async getTopCustomers(limit: number = 5) {
    const response = await api.get('/api/customers', {
      params: {
        'sort': 'total_spent:desc',
        'pagination[limit]': limit
      }
    });
    return response.data;
  },

  async getSalesAnalytics(period: string) {
    const response = await api.get('/api/analytics/sales', {
      params: { period }
    });
    return response.data;
  }
};