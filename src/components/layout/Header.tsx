import React, { useState } from 'react';
import { Bell, User, LogOut, Moon, Sun } from 'lucide-react';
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

const WelcomeMessage = styled.div`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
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
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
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
    background: var(--bg-tertiary);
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
  color: var(--text-secondary);
  font-size: 0.875rem;
`;

const UserMenu = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  box-shadow: var(--shadow);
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
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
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
  sidebarCollapsed: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onThemeToggle,
  isDark,
  sidebarCollapsed
}) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <HeaderContainer $sidebarCollapsed={sidebarCollapsed}>
      <HeaderLeft>
        <WelcomeMessage>
          Welcome Back, {user?.first_name || user?.username || 'User'}
        </WelcomeMessage>
      </HeaderLeft>

      <HeaderActions>
        <IconButton onClick={onThemeToggle} title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}>
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </IconButton>

        <IconButton title="Notifications">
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