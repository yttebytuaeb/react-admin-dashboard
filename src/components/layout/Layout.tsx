import React, { useState } from 'react';
import styled from 'styled-components';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useTheme } from '../../contexts/ThemeContext';

const LayoutContainer = styled.div`
  display: flex;
  height: 100vh;
  background-color: var(--bg-secondary);
  overflow: hidden;
  transition: background-color 0.3s ease;
`;

const MainContent = styled.div<{ $sidebarCollapsed: boolean }>`
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: ${props => props.$sidebarCollapsed ? '80px' : '256px'};
  overflow: hidden;
  transition: margin-left 0.3s ease;
`;

const ContentArea = styled.main`
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 2rem;
  background-color: var(--bg-secondary);
  transition: background-color 0.3s ease;
`;

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { isDark, toggleTheme } = useTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <LayoutContainer>
      <Sidebar collapsed={sidebarCollapsed} />
      <MainContent $sidebarCollapsed={sidebarCollapsed}>
        <Header 
          onThemeToggle={toggleTheme} 
          isDark={isDark}
          onSidebarToggle={handleSidebarToggle}
          sidebarCollapsed={sidebarCollapsed}
        />
        <ContentArea>
          {children}
        </ContentArea>
      </MainContent>
    </LayoutContainer>
  );
};