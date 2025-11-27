import React, { createContext, useState, useContext, useEffect, type ReactNode } from 'react';
import { authService } from '../services/strapiAuth';
import type { User, LoginCredentials } from '../types';
import { normalizeRole } from '../utils/roleUtils';

interface AuthContextType {
  user: User | null;
  role: string | null;
  roleType: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  loading: boolean;
  hasPermission: (allowedRoles: string[]) => boolean;
  isAdmin: boolean;
  isManager: boolean;
  isStaff: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [roleType, setRoleType] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('jwt');
      const userJson = localStorage.getItem('user');
      if (token && userJson) {
        authService.setToken(token);
        const userData = JSON.parse(userJson);
        setUser(userData);

        // Set role from localStorage or user data
        const storedRole = localStorage.getItem('userRole');
        const storedRoleType = localStorage.getItem('userRoleType');

        if (storedRole) {
          setRole(storedRole);
          setRoleType(storedRoleType);
        } else if (userData.role) {
          // Fallback if role is in user object but not in separate storage
          const roleName = typeof userData.role === 'string' ? userData.role : userData.role.name;
          setRole(roleName);
          if (typeof userData.role !== 'string' && userData.role.type) {
            setRoleType(userData.role.type);
          }
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('jwt');
      localStorage.removeItem('user');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userRoleType');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await authService.login(credentials);
      authService.setToken(response.jwt);
      localStorage.setItem('jwt', response.jwt);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);

      // Set role from response
      if (response.user.role) {
        const roleName = typeof response.user.role === 'string' ? response.user.role : response.user.role.name;
        setRole(roleName);
        localStorage.setItem('userRole', roleName);

        if (typeof response.user.role !== 'string' && response.user.role.type) {
          setRoleType(response.user.role.type);
          localStorage.setItem('userRoleType', response.user.role.type);
        }
      } else {
        console.warn('Login successful but no role returned in response.user:', response.user);
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.clearAuth();
    setUser(null);
    setRole(null);
    setRoleType(null);
  };

  /**
   * Get normalized role name for the current user
   */
  const getNormalizedRole = (): string => {
    let currentRole = role;

    if (!currentRole && user?.role) {
      currentRole = typeof user.role === 'string' ? user.role : user.role.name;
    }

    return currentRole ? normalizeRole(currentRole) : 'staff';
  };

  /**
   * Check if user has permission based on allowed roles
   * Admin role has universal access to everything
   */
  const hasPermission = (allowedRoles: string[]): boolean => {
    if (!user) return false;

    const userRole = getNormalizedRole();

    // Admin has access to everything
    if (userRole === 'admin') return true;

    // Normalize allowed roles and check if user role is included
    const normalizedAllowedRoles = allowedRoles.map(r => normalizeRole(r));
    return normalizedAllowedRoles.includes(userRole);
  };

  // Compute boolean role flags
  const normalizedUserRole = user ? getNormalizedRole() : null;
  const isAdmin = normalizedUserRole === 'admin';
  const isManager = normalizedUserRole === 'manager';
  const isStaff = normalizedUserRole ? ['staff', 'manager', 'admin'].includes(normalizedUserRole) : false;

  const value = {
    user,
    role,
    roleType,
    isAuthenticated: !!user,
    login,
    logout,
    isLoading,
    loading: isLoading,
    hasPermission,
    isAdmin,
    isManager,
    isStaff,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Convenience hook for permission checking
export const usePermission = (allowedRoles: string[]): boolean => {
  const { hasPermission } = useAuth();
  return hasPermission(allowedRoles);
};