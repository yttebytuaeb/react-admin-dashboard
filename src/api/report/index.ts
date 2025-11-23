import api from '../../services/api';
import type { Report, StrapiResponse } from '../../types';

export const reportApi = {
  async getReports(params?: any): Promise<StrapiResponse<Report[]>> {
    const response = await api.get('/api/reports', { params });
    return response.data;
  },

  async generateReport(data: {
    report_type: Report['attributes']['report_type'];
    period_start: string;
    period_end: string;
  }): Promise<StrapiResponse<Report>> {
    const response = await api.post('/api/reports', { data });
    return response.data;
  },
};