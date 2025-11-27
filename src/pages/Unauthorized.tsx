import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  padding: 2rem;
`;

const Card = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow-lg);
  padding: 3rem;
  max-width: 500px;
  width: 100%;
  text-align: center;
`;

const IconWrapper = styled.div`
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1.5rem;
  border-radius: 50%;
  background: var(--error-100);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--error-600);
`;

const Title = styled.h1`
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const Message = styled.p`
  font-size: 1rem;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
`;

const RoleInfo = styled.p`
  font-size: 0.875rem;
  color: var(--text-tertiary);
  margin-bottom: 2rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
`;

const PrimaryButton = styled(Button)`
  background: var(--primary-600);
  color: white;
  border: none;
  
  &:hover {
    background: var(--primary-700);
  }
`;

const SecondaryButton = styled(Button)`
  background: var(--bg-primary);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  
  &:hover {
    background: var(--bg-tertiary);
  }
`;

export const Unauthorized: React.FC = () => {
    const navigate = useNavigate();
    const { role, logout } = useAuth();

    return (
        <Container>
            <Card>
                <IconWrapper>
                    <AlertTriangle size={32} />
                </IconWrapper>

                <Title>Access Denied</Title>
                <Message>You don't have permission to access this page.</Message>
                <RoleInfo>
                    Your current role: <strong>{role || 'Unknown'}</strong>
                </RoleInfo>

                <ButtonGroup>
                    <SecondaryButton onClick={() => navigate(-1)}>
                        <ArrowLeft size={16} />
                        Go Back
                    </SecondaryButton>
                    <PrimaryButton onClick={() => navigate('/dashboard')}>
                        Go to Dashboard
                    </PrimaryButton>
                </ButtonGroup>

                <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border-color)' }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '1rem' }}>
                        Need different access? Contact your administrator or try logging in with a different account.
                    </p>
                    <SecondaryButton onClick={logout} style={{ margin: '0 auto' }}>
                        Logout
                    </SecondaryButton>
                </div>
            </Card>
        </Container>
    );
};
