import api from '../../services/api';
import type { Refund, StrapiResponse } from '../../types';

export const refundApi = {
  async getRefunds(params?: any): Promise<StrapiResponse<Refund[]>> {
    const response = await api.get('/api/refunds', {
      params: {
        populate: '*',
        ...params
      }
    });
    return response.data;
  },

  async createRefund(data: any): Promise<StrapiResponse<Refund>> {
    const response = await api.post('/api/refunds', { data });
    return response.data;
  },
};