import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Archive,
  BarChart3,
  Settings,
  Tag,
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const SidebarContainer = styled.div<{ $collapsed: boolean }>`
  width: ${props => props.$collapsed ? '80px' : '256px'};
  background: var(--bg-primary);
  border-right: 1px solid var(--border-color);
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  z-index: 40;
  transition: width 0.3s ease;
  overflow: hidden;
`;

const Logo = styled.div<{ $collapsed: boolean }>`
  padding: 1.5rem ${props => props.$collapsed ? '0.5rem' : '1rem'};
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: ${props => props.$collapsed ? 'center' : 'space-between'};
  height: 80px;
  
  h1 {
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--primary-600);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    display: ${props => props.$collapsed ? 'none' : 'block'};
  }
`;

const ToggleButton = styled.button`
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.2s;

  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
`;

const Nav = styled.nav<{ $collapsed: boolean }>`
  flex: 1;
  padding: 1rem ${props => props.$collapsed ? '0.5rem' : '1rem'};
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const NavItem = styled(Link) <{ $isActive: boolean; $collapsed: boolean }>`
  display: flex;
  align-items: center;
  padding: 0.75rem ${props => props.$collapsed ? '0.75rem' : '1rem'};
  border-radius: 0.5rem;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.875rem;
  transition: all 0.2s;
  background: ${props => props.$isActive ? 'var(--primary-50)' : 'transparent'};
  color: ${props => props.$isActive ? 'var(--primary-700)' : 'var(--text-secondary)'};
  border: ${props => props.$isActive ? '1px solid var(--primary-200)' : '1px solid transparent'};
  justify-content: ${props => props.$collapsed ? 'center' : 'flex-start'};

  &:hover {
    background: ${props => props.$isActive ? 'var(--primary-50)' : 'var(--bg-tertiary)'};
    color: ${props => props.$isActive ? 'var(--primary-700)' : 'var(--text-primary)'};
  }

  svg {
    margin-right: ${props => props.$collapsed ? '0' : '0.75rem'};
    width: 1.25rem;
    height: 1.25rem;
    color: ${props => props.$isActive ? 'var(--primary-500)' : 'var(--text-tertiary)'};
    flex-shrink: 0;
  }
`;

const NavText = styled.span<{ $collapsed: boolean }>`
  white-space: nowrap;
  overflow: hidden;
  opacity: ${props => props.$collapsed ? '0' : '1'};
  transition: opacity 0.3s ease;
  width: ${props => props.$collapsed ? '0' : 'auto'};
`;

interface NavigationItem {
  name: string;
  href: string;
  icon: any;
  allowedRoles?: string[]; // If undefined, accessible to all authenticated users
}

const navigation: NavigationItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Products', href: '/products', icon: Package, allowedRoles: ['admin', 'manager'] },
  { name: 'Categories', href: '/categories', icon: Tag, allowedRoles: ['admin'] },
  { name: 'Orders', href: '/orders', icon: ShoppingCart, allowedRoles: ['admin', 'manager', 'staff'] },
  { name: 'Customers', href: '/customers', icon: Users, allowedRoles: ['admin', 'manager', 'staff'] },
  { name: 'Inventory', href: '/inventory', icon: Archive, allowedRoles: ['admin', 'manager', 'staff'] },
  { name: 'Staff', href: '/staff', icon: Users, allowedRoles: ['admin'] },
  { name: 'Reports', href: '/reports', icon: BarChart3, allowedRoles: ['admin', 'manager'] },
  { name: 'Settings', href: '/settings', icon: Settings, allowedRoles: ['admin'] },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const location = useLocation();
  const { hasPermission } = useAuth();

  // Filter navigation items based on user role
  const visibleNavigation = navigation.filter(item => {
    // If no roles specified, show to all authenticated users
    if (!item.allowedRoles || item.allowedRoles.length === 0) {
      return true;
    }
    // Check if user has permission
    return hasPermission(item.allowedRoles);
  });

  return (
    <SidebarContainer $collapsed={collapsed}>
      <Logo $collapsed={collapsed}>
        <h1>Flamingo Garment</h1>
        <ToggleButton onClick={onToggle} title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}>
          {collapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </ToggleButton>
      </Logo>
      <Nav $collapsed={collapsed}>
        {visibleNavigation.map((item) => {
          const isActive = location.pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <NavItem
              key={item.name}
              to={item.href}
              $isActive={isActive}
              $collapsed={collapsed}
              title={collapsed ? item.name : undefined}
            >
              <Icon />
              <NavText $collapsed={collapsed}>{item.name}</NavText>
            </NavItem>
          );
        })}
      </Nav>
    </SidebarContainer>
  );
};