import api from '../../services/api';
import type { User, StrapiResponse } from '../../types';

export const userApi = {
  // Get all users
  async getUsers(params?: any): Promise<StrapiResponse<User[]>> {
    const response = await api.get('/api/users', { params });
    return response.data;
  },

  // Get user by ID
  async getUserById(id: number): Promise<StrapiResponse<User>> {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },

  // Create user - use content API endpoint (requires auth)
  async createUser(data: {
    username: string;
    email: string;
    password: string;
    role?: number;
    confirmed?: boolean;
    blocked?: boolean;
    firstname?: string;
    lastname?: string;
  }): Promise<StrapiResponse<User>> {
    const response = await api.post('/api/users', {
      username: data.username,
      email: data.email,
      password: data.password,
      role: data.role,
      confirmed: data.confirmed ?? true,
      blocked: data.blocked ?? false,
      firstname: data.firstname,
      lastname: data.lastname,
    });
    return response.data;
  },

  // Alternative: create then assign role (requires admin permissions)
  async createUserWithRole(data: {
    username: string;
    email: string;
    password: string;
    role: number;
    firstname?: string;
    lastname?: string;
  }): Promise<StrapiResponse<User>> {
    try {
      // Use the /api/users endpoint which allows creating users with roles directly
      const response = await api.post('/api/users', {
        username: data.username,
        email: data.email,
        password: data.password,
        role: data.role,
        confirmed: true,
        blocked: false,
        firstname: data.firstname,
        lastname: data.lastname,
      });

      return { data: response.data };
    } catch (error: any) {
      console.error('Error creating user with role:', error.response?.data || error.message);
      throw error;
    }
  },

  // Update user
  async updateUser(id: number, data: Partial<User>): Promise<StrapiResponse<User>> {
    const response = await api.put(`/api/users/${id}`, data);
    return response.data;
  },

  // Delete user
  async deleteUser(id: number): Promise<void> {
    await api.delete(`/api/users/${id}`);
  },

  // Get user roles (you might need to create a roles endpoint in Strapi)
  async getRoles(): Promise<any> {
    const response = await api.get('/api/users-permissions/roles');
    return response.data;
  }
};