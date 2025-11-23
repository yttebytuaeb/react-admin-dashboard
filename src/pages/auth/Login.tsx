import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { authService } from '../../services/strapiAuth';
import { Moon, Sun } from 'lucide-react';

const LoginContainer = styled.div`
  display: flex;
  min-height: 100vh;
`;

const BrandSection = styled.div`
  flex: 1;
  background: linear-gradient(135deg, var(--primary-600) 0%, var(--primary-800) 100%);
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  }
`;

const BrandContent = styled.div`
  position: relative;
  z-index: 1;
  text-align: center;
  max-width: 400px;
`;

const BrandLogo = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const BrandName = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
`;

const BrandTagline = styled.p`
  font-size: 1.125rem;
  opacity: 0.9;
  line-height: 1.6;
`;

const FormSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  background: var(--gray-50);
`;

const FormContainer = styled.div`
  width: 100%;
  max-width: 400px;
`;

const FormTitle = styled.h2`
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.5rem;
`;

const FormSubtitle = styled.p`
  color: var(--gray-600);
  margin-bottom: 2rem;
`;

const Form = styled.form`
  background: white;
  padding: 2rem;
  border-radius: 0.5rem;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--gray-200);
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--gray-700);
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--gray-300);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 3px var(--primary-100);
  }
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  width: 100%;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.$variant === 'secondary' ? `
    background: white;
    color: var(--gray-700);
    border: 1px solid var(--gray-300);
    
    &:hover {
      background: var(--gray-50);
    }
  ` : `
    background: var(--primary-600);
    color: white;
    
    &:hover:not(:disabled) {
      background: var(--primary-700);
    }
  `}
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  background: var(--error-50);
  border: 1px solid var(--error-200);
  color: var(--error-700);
  padding: 0.75rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
  font-size: 0.875rem;
`;

const SuccessMessage = styled.div`
  background: var(--success-50);
  border: 1px solid var(--success-200);
  color: var(--success-700);
  padding: 0.75rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
  font-size: 0.875rem;
`;

const ForgotPasswordLink = styled.button`
  background: none;
  border: none;
  color: var(--primary-600);
  font-size: 0.875rem;
  cursor: pointer;
  padding: 0;
  
  &:hover {
    color: var(--primary-700);
    text-decoration: underline;
  }
`;
const ThemeToggle = styled.button`
  position: absolute;
  top: 2rem;
  right: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.05);
  }
`;

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
   const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login({ identifier: email, password });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authService.forgotPassword(email);
      setResetSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  if (forgotPasswordMode) {
    return (
      <LoginContainer>
        <BrandSection>
          <ThemeToggle onClick={toggleTheme}>
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </ThemeToggle>
          <BrandContent>
            <BrandLogo>👕</BrandLogo>
            <BrandName>Flamingo Garment</BrandName>
            <BrandTagline>
              Premium clothing brand with exceptional quality and style for the modern individual.
            </BrandTagline>
          </BrandContent>
        </BrandSection>

        <FormSection>
          <FormContainer>
            <FormTitle>Reset Password</FormTitle>
            <FormSubtitle>
              {resetSent 
                ? "Check your email for reset instructions" 
                : "Enter your email to reset your password"
              }
            </FormSubtitle>

            {resetSent ? (
              <div style={{ textAlign: 'center' }}>
                <SuccessMessage>
                  Password reset instructions have been sent to your email.
                </SuccessMessage>
                <Button 
                  $variant="secondary" 
                  onClick={() => setForgotPasswordMode(false)}
                  style={{ marginTop: '1rem' }}
                >
                  Back to Login
                </Button>
              </div>
            ) : (
              <Form onSubmit={handleForgotPassword}>
                {error && <ErrorMessage>{error}</ErrorMessage>}

                <FormGroup>
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </FormGroup>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <Button 
                    type="button"
                    $variant="secondary"
                    onClick={() => setForgotPasswordMode(false)}
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? 'Sending...' : 'Send Reset Link'}
                  </Button>
                </div>
              </Form>
            )}
          </FormContainer>
        </FormSection>
      </LoginContainer>
    );
  }

  return (
    <LoginContainer>
      <BrandSection>
        <ThemeToggle onClick={toggleTheme}>
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </ThemeToggle>
        <BrandContent>
          <BrandLogo>👕</BrandLogo>
          <BrandName>Flamingo Garment</BrandName>
          <BrandTagline>
            Premium clothing brand with exceptional quality and style for the modern individual.
          </BrandTagline>
        </BrandContent>
      </BrandSection>

      <FormSection>
        <FormContainer>
          <FormTitle>Welcome Back</FormTitle>
          <FormSubtitle>Sign in to your admin dashboard</FormSubtitle>

          <Form onSubmit={handleLogin}>
            {error && <ErrorMessage>{error}</ErrorMessage>}

            <FormGroup>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormGroup>

            <FormGroup style={{ textAlign: 'right' }}>
              <ForgotPasswordLink 
                type="button"
                onClick={() => setForgotPasswordMode(true)}
              >
                Forgot your password?
              </ForgotPasswordLink>
            </FormGroup>

            <Button 
              type="submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </Form>
        </FormContainer>
      </FormSection>
    </LoginContainer>
  );
};