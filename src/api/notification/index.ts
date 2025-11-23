import api from '../../services/api';
import type { Notification, StrapiResponse } from '../../types';

export const notificationApi = {
  // Get all notifications
  async getNotifications(params?: any): Promise<StrapiResponse<Notification[]>> {
    const response = await api.get('/api/notifications', {
      params: {
        populate: '*',
        ...params
      }
    });
    return response.data;
  },

  // Mark notification as read
  async markAsRead(id: number): Promise<StrapiResponse<Notification>> {
    const response = await api.put(`/api/notifications/${id}`, {
      data: { is_read: true }
    });
    return response.data;
  },

  // Get unread notifications
  async getUnreadNotifications(): Promise<StrapiResponse<Notification[]>> {
    const response = await api.get('/api/notifications', {
      params: {
        populate: '*',
        'filters[is_read][$eq]': false
      }
    });
    return response.data;
  },
};