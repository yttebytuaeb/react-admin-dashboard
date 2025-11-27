import api from '../../services/api';
import type { Customer, StrapiResponse } from '../../types';

export const customerApi = {
  // Get all customers
  async getCustomers(params?: any): Promise<StrapiResponse<Customer[]>> {
    const response = await api.get('/api/customers', { params });
    return response.data;
  },

  // Get customer by ID
  async getCustomerById(id: number): Promise<StrapiResponse<Customer>> {
    const response = await api.get(`/api/customers/${id}`);
    return response.data;
  },

  // Create customer
  async createCustomer(data: any): Promise<StrapiResponse<Customer>> {
    const response = await api.post('/api/customers', { data });
    return response.data;
  },

  // Update customer
  async updateCustomer(id: number, data: Partial<Customer['attributes']>): Promise<StrapiResponse<Customer>> {
    const response = await api.put(`/api/customers/${id}`, { data });
    return response.data;
  },

  // Get customer by email
  async getCustomerByEmail(email: string): Promise<StrapiResponse<Customer>> {
    const response = await api.get('/api/customers', {
      params: {
        'filters[email][$eq]': email
      }
    });
    return response.data;
  },
};