import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Save, User, Shield, Bell, Palette, Database, Mail } from 'lucide-react';
import { userApi } from '../../api/user';
import { authApi } from '../../api/auth';
import type { User as UserType } from '../../types';

// Styled Components
const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const PageTitle = styled.h1`
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const PageSubtitle = styled.p`
  color: var(--text-tertiary);
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  background: var(--bg-primary);
  color: var(--text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
  }
  
  svg {
    margin-right: 0.5rem;
    width: 1rem;
    height: 1rem;
  }
`;

const PrimaryButton = styled(ActionButton)`
  background: var(--primary-600);
  color: white;
  border-color: var(--primary-600);
  
  &:hover {
    background: var(--primary-700);
  }
`;

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
`;

const SettingsSidebar = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-color);
  overflow: hidden;
`;

const SettingsNav = styled.nav`
  display: flex;
  flex-direction: column;
`;

const SettingsNavItem = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  padding: 1rem 1.5rem;
  border: none;
  background: ${props => props.$active ? 'var(--primary-50)' : 'transparent'};
  color: ${props => props.$active ? 'var(--primary-700)' : 'var(--text-secondary)'};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border-left: 3px solid ${props => props.$active ? 'var(--primary-500)' : 'transparent'};
  
  &:hover {
    background: var(--bg-tertiary);
  }
  
  svg {
    margin-right: 0.75rem;
    width: 1rem;
    height: 1rem;
  }
`;

const SettingsContent = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-color);
  padding: 2rem;
`;

const Section = styled.section`
  margin-bottom: 2rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background: var(--bg-tertiary);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  resize: vertical;
  min-height: 100px;
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: var(--text-secondary);
  cursor: pointer;
  
  input {
    margin-right: 0.75rem;
  }
`;

const HelpText = styled.p`
  font-size: 0.75rem;
  color: var(--text-tertiary);
  margin-top: 0.5rem;
`;

const settingsSections = [
  { id: 'profile', label: 'Personal Information', icon: User },
  { id: 'security', label: 'Login & Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Theme & Language', icon: Palette },
  { id: 'general', label: 'Store Settings', icon: Database },
  { id: 'email', label: 'Email Settings', icon: Mail },
];

export const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);

  // Profile form state - SIMPLIFIED (removed phone, jobTitle, department)
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: ''
  });

  // Security form state
  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: false,
    lowStockAlerts: true,
    newOrderAlerts: true,
    systemUpdates: false,
    marketingEmails: false
  });

  // Appearance settings
  const [appearance, setAppearance] = useState({
    theme: 'light',
    language: 'en',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY'
  });

  // General store settings
  const [general, setGeneral] = useState({
    storeName: 'Flamingo Garment',
    storeEmail: 'info@flamingogarment.com',
    storePhone: '+1 (555) 123-4567',
    storeAddress: '123 Fashion Street, New York, NY 10001',
    currency: 'USD',
    lowStockThreshold: 10
  });

  // Email settings
  const [email, setEmail] = useState({
    orderConfirmation: 'Thank you for your order! Your order has been confirmed and is being processed.',
    shippingNotification: 'Great news! Your order has been shipped and is on its way to you.',
    smtpHost: '',
    smtpPort: '',
    smtpUsername: '',
    smtpPassword: ''
  });

  useEffect(() => {
    fetchCurrentUser();
    loadSettings();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const user = await authApi.getMe();
      setCurrentUser(user);
      setProfile({
        firstName: user.firstname || '',
        lastName: user.lastname || '',
        email: user.email
      });
    } catch (error) {
      console.error('Failed to fetch current user:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const savedSettings = localStorage.getItem('app-settings');
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        setNotifications(settings.notifications || notifications);
        setAppearance(settings.appearance || appearance);
        setGeneral(settings.general || general);
        setEmail(settings.email || email);

        if (settings.appearance?.theme) {
          document.documentElement.setAttribute('data-theme', settings.appearance.theme);
        }
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const settingsToSave = {
        notifications,
        appearance,
        general,
        email,
        lastUpdated: new Date().toISOString()
      };

      localStorage.setItem('app-settings', JSON.stringify(settingsToSave));
      document.documentElement.setAttribute('data-theme', appearance.theme);

      if (activeSection === 'profile' && currentUser) {
        await userApi.updateUser(currentUser.id, {
          firstname: profile.firstName,
          lastname: profile.lastName
        });
      }

      if (activeSection === 'security' && security.newPassword) {
        if (security.newPassword !== security.confirmPassword) {
          alert('New passwords do not match!');
          setSaving(false);
          return;
        }
        alert('Password change functionality would be implemented here');
      }

      alert('Settings saved successfully!');
    } catch (error: any) {
      console.error('Failed to save settings:', error);
      alert(error.response?.data?.error?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async () => {
    await saveSettings();
  };

  const renderSectionContent = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
          <div style={{
            width: '2rem',
            height: '2rem',
            border: '2px solid var(--primary-600)',
            borderTop: '2px solid transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
        </div>
      );
    }

    switch (activeSection) {
      case 'profile':
        return (
          <div>
            <Section>
              <SectionTitle>Personal Information</SectionTitle>
              <FormGrid>
                <FormGroup>
                  <Label>First Name</Label>
                  <Input
                    type="text"
                    value={profile.firstName}
                    onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Enter your first name"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Last Name</Label>
                  <Input
                    type="text"
                    value={profile.lastName}
                    onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Enter your last name"
                  />
                </FormGroup>
              </FormGrid>
              <FormGroup>
                <Label>Email Address</Label>
                <Input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                  disabled
                />
                <HelpText>
                  Email cannot be changed. Contact an administrator if you need to update your email address.
                </HelpText>
              </FormGroup>
            </Section>
          </div>
        );

      case 'security':
        return (
          <div>
            <Section>
              <SectionTitle>Change Password</SectionTitle>
              <FormGrid>
                <FormGroup>
                  <Label>Current Password</Label>
                  <Input
                    type="password"
                    value={security.currentPassword}
                    onChange={(e) => setSecurity(prev => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="Enter current password"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    value={security.newPassword}
                    onChange={(e) => setSecurity(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Enter new password"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Confirm New Password</Label>
                  <Input
                    type="password"
                    value={security.confirmPassword}
                    onChange={(e) => setSecurity(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Confirm new password"
                  />
                </FormGroup>
              </FormGrid>
            </Section>

            <Section>
              <SectionTitle>Login Activity</SectionTitle>
              <div style={{ padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '0.375rem' }}>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Last login: {currentUser?.lastLogin ? new Date(currentUser.lastLogin).toLocaleString() : 'Never'}
                </p>
                <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Account created: {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString() : 'Unknown'}
                </p>
              </div>
            </Section>
          </div>
        );

      case 'notifications':
        return (
          <div>
            <Section>
              <SectionTitle>Notification Preferences</SectionTitle>
              <CheckboxGroup>
                <CheckboxLabel>
                  <input
                    type="checkbox"
                    checked={notifications.emailNotifications}
                    onChange={(e) => setNotifications(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                  />
                  Email Notifications
                </CheckboxLabel>
                <CheckboxLabel>
                  <input
                    type="checkbox"
                    checked={notifications.pushNotifications}
                    onChange={(e) => setNotifications(prev => ({ ...prev, pushNotifications: e.target.checked }))}
                  />
                  Push Notifications
                </CheckboxLabel>
                <CheckboxLabel>
                  <input
                    type="checkbox"
                    checked={notifications.lowStockAlerts}
                    onChange={(e) => setNotifications(prev => ({ ...prev, lowStockAlerts: e.target.checked }))}
                  />
                  Low Stock Alerts
                </CheckboxLabel>
                <CheckboxLabel>
                  <input
                    type="checkbox"
                    checked={notifications.newOrderAlerts}
                    onChange={(e) => setNotifications(prev => ({ ...prev, newOrderAlerts: e.target.checked }))}
                  />
                  New Order Alerts
                </CheckboxLabel>
                <CheckboxLabel>
                  <input
                    type="checkbox"
                    checked={notifications.systemUpdates}
                    onChange={(e) => setNotifications(prev => ({ ...prev, systemUpdates: e.target.checked }))}
                  />
                  System Updates
                </CheckboxLabel>
                <CheckboxLabel>
                  <input
                    type="checkbox"
                    checked={notifications.marketingEmails}
                    onChange={(e) => setNotifications(prev => ({ ...prev, marketingEmails: e.target.checked }))}
                  />
                  Marketing Emails
                </CheckboxLabel>
              </CheckboxGroup>
            </Section>
          </div>
        );

      case 'appearance':
        return (
          <div>
            <Section>
              <SectionTitle>Theme & Language</SectionTitle>
              <FormGrid>
                <FormGroup>
                  <Label>Theme</Label>
                  <Select
                    value={appearance.theme}
                    onChange={(e) => setAppearance(prev => ({ ...prev, theme: e.target.value }))}
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="auto">Auto (System)</option>
                  </Select>
                </FormGroup>
                <FormGroup>
                  <Label>Language</Label>
                  <Select
                    value={appearance.language}
                    onChange={(e) => setAppearance(prev => ({ ...prev, language: e.target.value }))}
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                  </Select>
                </FormGroup>
                <FormGroup>
                  <Label>Timezone</Label>
                  <Select
                    value={appearance.timezone}
                    onChange={(e) => setAppearance(prev => ({ ...prev, timezone: e.target.value }))}
                  >
                    <option value="UTC">UTC</option>
                    <option value="EST">Eastern Time</option>
                    <option value="PST">Pacific Time</option>
                    <option value="CST">Central Time</option>
                  </Select>
                </FormGroup>
                <FormGroup>
                  <Label>Date Format</Label>
                  <Select
                    value={appearance.dateFormat}
                    onChange={(e) => setAppearance(prev => ({ ...prev, dateFormat: e.target.value }))}
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </Select>
                </FormGroup>
              </FormGrid>
            </Section>
          </div>
        );

      case 'general':
        return (
          <div>
            <Section>
              <SectionTitle>Store Information</SectionTitle>
              <FormGrid>
                <FormGroup>
                  <Label>Store Name</Label>
                  <Input
                    type="text"
                    value={general.storeName}
                    onChange={(e) => setGeneral(prev => ({ ...prev, storeName: e.target.value }))}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Store Email</Label>
                  <Input
                    type="email"
                    value={general.storeEmail}
                    onChange={(e) => setGeneral(prev => ({ ...prev, storeEmail: e.target.value }))}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Store Phone</Label>
                  <Input
                    type="tel"
                    value={general.storePhone}
                    onChange={(e) => setGeneral(prev => ({ ...prev, storePhone: e.target.value }))}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Store Address</Label>
                  <Input
                    type="text"
                    value={general.storeAddress}
                    onChange={(e) => setGeneral(prev => ({ ...prev, storeAddress: e.target.value }))}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Currency</Label>
                  <Select
                    value={general.currency}
                    onChange={(e) => setGeneral(prev => ({ ...prev, currency: e.target.value }))}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </Select>
                </FormGroup>
                <FormGroup>
                  <Label>Low Stock Threshold</Label>
                  <Input
                    type="number"
                    value={general.lowStockThreshold}
                    onChange={(e) => setGeneral(prev => ({ ...prev, lowStockThreshold: parseInt(e.target.value) || 10 }))}
                    min="1"
                  />
                </FormGroup>
              </FormGrid>
            </Section>
          </div>
        );

      case 'email':
        return (
          <div>
            <Section>
              <SectionTitle>Email Templates</SectionTitle>
              <FormGroup>
                <Label>Order Confirmation Template</Label>
                <Textarea
                  value={email.orderConfirmation}
                  onChange={(e) => setEmail(prev => ({ ...prev, orderConfirmation: e.target.value }))}
                />
              </FormGroup>
              <FormGroup>
                <Label>Shipping Notification Template</Label>
                <Textarea
                  value={email.shippingNotification}
                  onChange={(e) => setEmail(prev => ({ ...prev, shippingNotification: e.target.value }))}
                />
              </FormGroup>
            </Section>

            <Section>
              <SectionTitle>SMTP Settings</SectionTitle>
              <FormGrid>
                <FormGroup>
                  <Label>SMTP Host</Label>
                  <Input
                    type="text"
                    value={email.smtpHost}
                    onChange={(e) => setEmail(prev => ({ ...prev, smtpHost: e.target.value }))}
                    placeholder="smtp.gmail.com"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>SMTP Port</Label>
                  <Input
                    type="number"
                    value={email.smtpPort}
                    onChange={(e) => setEmail(prev => ({ ...prev, smtpPort: e.target.value }))}
                    placeholder="587"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>SMTP Username</Label>
                  <Input
                    type="text"
                    value={email.smtpUsername}
                    onChange={(e) => setEmail(prev => ({ ...prev, smtpUsername: e.target.value }))}
                    placeholder="your-email@gmail.com"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>SMTP Password</Label>
                  <Input
                    type="password"
                    value={email.smtpPassword}
                    onChange={(e) => setEmail(prev => ({ ...prev, smtpPassword: e.target.value }))}
                    placeholder="Your SMTP password"
                  />
                </FormGroup>
              </FormGrid>
            </Section>
          </div>
        );

      default:
        return <div>Select a settings section</div>;
    }
  };

  return (
    <div>
      <PageHeader>
        <div>
          <PageTitle>Settings</PageTitle>
          <PageSubtitle>Manage your account and application preferences</PageSubtitle>
        </div>
        <HeaderActions>
          <PrimaryButton onClick={handleSaveSettings} disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </PrimaryButton>
        </HeaderActions>
      </PageHeader>

      <SettingsGrid>
        <SettingsSidebar>
          <SettingsNav>
            {settingsSections.map((section) => {
              const Icon = section.icon;
              return (
                <SettingsNavItem
                  key={section.id}
                  $active={activeSection === section.id}
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon />
                  {section.label}
                </SettingsNavItem>
              );
            })}
          </SettingsNav>
        </SettingsSidebar>

        <SettingsContent>
          {renderSectionContent()}
        </SettingsContent>
      </SettingsGrid>
    </div>
  );
};