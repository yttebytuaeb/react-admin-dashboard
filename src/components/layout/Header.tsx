import React, { useState } from 'react';
import { Bell, User, LogOut, Search, Moon, Sun, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import styled from 'styled-components';

const HeaderContainer = styled.header<{ $sidebarCollapsed: boolean }>`
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  padding: 0 2rem;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 30;
  margin-left: 0;
  transition: margin-left 0.3s ease;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const SidebarToggle = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: none;
  background: none;
  border-radius: 0.375rem;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
`;


const SearchContainer = styled.div`
  position: relative;
  max-width: 400px;
  width: 100%;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.5rem 1rem 0.5rem 2.5rem;
  border: 1px solid var(--gray-300);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--gray-50);
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    background: white;
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--gray-400);
  width: 1rem;
  height: 1rem;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: none;
  background: none;
  border-radius: 0.375rem;
  color: var(--gray-600);
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--gray-100);
    color: var(--gray-700);
  }
`;

const UserMenuButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border: none;
  background: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--gray-100);
  }
`;

const UserAvatar = styled.div`
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: var(--primary-100);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-600);
`;

const UserName = styled.span`
  font-weight: 500;
  color: var(--gray-700);
  font-size: 0.875rem;
`;

const UserMenu = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 0.375rem;
  box-shadow: var(--shadow-lg);
  min-width: 200px;
  z-index: 40;
`;

const UserMenuItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  font-size: 0.875rem;
  color: var(--gray-700);
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--gray-50);
  }
  
  svg {
    width: 1rem;
    height: 1rem;
  }
`;

const UserMenuContainer = styled.div`
  position: relative;
`;

interface HeaderProps {
  onThemeToggle: () => void;
  isDark: boolean;
  onSidebarToggle: () => void;
  sidebarCollapsed: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onThemeToggle, 
  isDark, 
  onSidebarToggle, 
  sidebarCollapsed 
}) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <HeaderContainer $sidebarCollapsed={sidebarCollapsed}>
      <HeaderLeft>
        <SidebarToggle onClick={onSidebarToggle}>
          {sidebarCollapsed ? <Menu size={20} /> : <X size={20} />}
        </SidebarToggle>
        
        <SearchContainer>
          <SearchIcon />
          <SearchInput
            type="search"
            placeholder="Search..."
          />
        </SearchContainer>
      </HeaderLeft>
      
      <HeaderActions>
        <IconButton onClick={onThemeToggle}>
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </IconButton>
        
        <IconButton>
          <Bell size={20} />
        </IconButton>
        
        <UserMenuContainer>
          <UserMenuButton onClick={() => setShowUserMenu(!showUserMenu)}>
            <UserAvatar>
              <User size={16} />
            </UserAvatar>
            <UserName>{user?.username}</UserName>
          </UserMenuButton>

          {showUserMenu && (
            <UserMenu>
              <UserMenuItem onClick={logout}>
                <LogOut size={16} />
                Sign out
              </UserMenuItem>
            </UserMenu>
          )}
        </UserMenuContainer>
      </HeaderActions>
    </HeaderContainer>
  );
};