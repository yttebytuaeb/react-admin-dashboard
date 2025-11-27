import api from './api';
import type { AuthResponse, LoginCredentials, RegisterData, User } from '../types';

class AuthService {
  setToken(token: string | null) {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common['Authorization'];
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/local', {
      identifier: credentials.identifier,
      password: credentials.password
    });

    // After successful login, fetch user with role and store it
    if (response.data.jwt) {
      this.setToken(response.data.jwt);
      const userWithRole = await this.getMe();

      // Store role in localStorage for quick access
      if (userWithRole.role) {
        localStorage.setItem('userRole', userWithRole.role.name);
        localStorage.setItem('userRoleType', userWithRole.role.type);
      }

      // Update response with full user data including role
      response.data.user = userWithRole;
    }

    return response.data;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/local/register', {
      username: data.email.split('@')[0],
      email: data.email,
      password: data.password,
      firstname: data.firstname,
      lastname: data.lastname
    });
    return response.data;
  }

  async forgotPassword(email: string): Promise<void> {
    await api.post('/api/auth/forgot-password', {
      email
    });
  }

  async resetPassword(code: string, password: string, passwordConfirmation: string): Promise<void> {
    await api.post('/api/auth/reset-password', {
      code,
      password,
      passwordConfirmation
    });
  }

  async getMe(): Promise<User> {
    try {
      const response = await api.get('/api/users/me', {
        params: {
          populate: 'role'
        }
      });

      console.log('getMe response:', response.data);

      // If role is not populated, fetch by ID
      if (!response.data.role && response.data.id) {
        console.warn('Role not populated, fetching user by ID');
        const userResponse = await api.get(`/api/users/${response.data.id}`, {
          params: {
            populate: 'role'
          }
        });
        console.log('User by ID response:', userResponse.data);
        return userResponse.data;
      }

      return response.data;
    } catch (error) {
      console.error('getMe error:', error);
      throw error;
    }
  }

  getUserRole(): string | null {
    return localStorage.getItem('userRole');
  }

  getUserRoleType(): string | null {
    return localStorage.getItem('userRoleType');
  }

  hasRole(allowedRoles: string[]): boolean {
    const userRole = this.getUserRole();
    if (!userRole) return false;
    return allowedRoles.includes(userRole);
  }

  isAdmin(): boolean {
    return this.hasRole(['Admin']);
  }

  isManager(): boolean {
    return this.hasRole(['Manager']);
  }

  isStaff(): boolean {
    return this.hasRole(['Staff']);
  }

  clearAuth(): void {
    localStorage.removeItem('jwt');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userRoleType');
    this.setToken(null);
  }
}

export const authService = new AuthService();