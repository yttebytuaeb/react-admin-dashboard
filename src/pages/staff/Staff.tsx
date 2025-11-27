import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Search, UserPlus, Edit, Trash2, Users, Shield, X, Eye } from 'lucide-react';
import { userApi } from '../../api/user';
import type { User, StrapiResponse } from '../../types';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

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

const SummaryCards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const SummaryCard = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
  border: 1px solid var(--border-color);
`;

const SummaryIcon = styled.div`
  width: 3rem;
  height: 3rem;
  border-radius: 0.375rem;
  background: var(--primary-100);
  color: var(--primary-600);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
`;

const SummaryValue = styled.div`
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
`;

const SummaryLabel = styled.div`
  font-size: 0.875rem;
  color: var(--text-tertiary);
`;

const FiltersSection = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border: 1px solid var(--border-color);
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 1rem;
  align-items: end;
`;

const SearchContainer = styled.div`
  position: relative;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.5rem 1rem 0.5rem 2.5rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
  width: 1rem;
  height: 1rem;
`;

const Select = styled.select`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  min-width: 150px;
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
  }
`;

const StaffTable = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-color);
  overflow: hidden;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  background: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-color);
`;

const TableHeaderCell = styled.th`
  padding: 1rem 1.5rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const TableRow = styled.tr`
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const TableCell = styled.td`
  padding: 1rem 1.5rem;
  color: var(--text-secondary);
`;

const StaffAvatar = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: var(--primary-100);
  color: var(--primary-600);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.875rem;
`;

const StaffInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const StaffName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
`;

const StaffEmail = styled.div`
  font-size: 0.75rem;
  color: var(--text-tertiary);
  margin-top: 0.125rem;
`;

const Badge = styled.span<{ $variant: 'primary' | 'success' | 'warning' | 'error' }>`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  
  ${props => {
    switch (props.$variant) {
      case 'success':
        return 'background: var(--success-100); color: var(--success-700);';
      case 'warning':
        return 'background: var(--warning-100); color: var(--warning-700);';
      case 'error':
        return 'background: var(--error-100); color: var(--error-700);';
      default:
        return 'background: var(--primary-100); color: var(--primary-700);';
    }
  }}
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
`;

const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border: none;
  background: none;
  border-radius: 0.375rem;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--text-tertiary);
  
  svg {
    width: 4rem;
    height: 4rem;
    margin: 0 auto 1rem;
    color: var(--text-tertiary);
    opacity: 0.5;
  }
`;

// Card-like Modal Components
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
`;

const ModalContainer = styled.div`
  background: var(--bg-primary);
  border-radius: 0.75rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  width: 100%;
  max-width: 500px;
  overflow: hidden;
`;

const ModalHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ModalTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.375rem;
  transition: all 0.2s;
  &:hover { background: var(--bg-tertiary); color: var(--text-primary); }
`;

const ModalBody = styled.div`
  padding: 1.5rem;
  max-height: 60vh;
  overflow-y: auto;
`;

const ModalFooter = styled.div`
  padding: 1rem 1.5rem;
  background: var(--bg-tertiary);
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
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
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
`;

const ModalSelect = styled.select`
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

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-color);
  
  &:last-child {
    border-bottom: none;
  }
`;

const InfoLabel = styled.span`
  font-weight: 500;
  color: var(--text-secondary);
`;

const InfoValue = styled.span`
  color: var(--text-primary);
`;

interface StaffMember {
  id: number;
  username: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

const rolePermissions = {
  admin: ['Dashboard', 'Products', 'Orders', 'Customers', 'Inventory', 'Reports', 'Settings', 'Staff'],
  manager: ['Dashboard', 'Products', 'Orders', 'Customers', 'Inventory', 'Reports'],
  staff: ['Dashboard', 'Orders', 'Customers']
};

export const Staff: React.FC = () => {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

  const [roles, setRoles] = useState<Array<{ id: number; name: string }>>([]);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'staff'
  });
  const [editFormData, setEditFormData] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    role: 'staff',
    blocked: false
  });

  useEffect(() => {
    fetchStaff();
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await userApi.getRoles();
      const list = res?.roles || res?.data?.roles || res?.data || [];
      setRoles((list || []).map((r: any) => ({ id: r.id, name: r.name })));
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  };

  const fetchStaff = async () => {
    try {
      const response: StrapiResponse<User[]> = await userApi.getUsers({ populate: 'role' });

      // Transform Strapi users to our StaffMember format
      const staffMembers: StaffMember[] = (response.data || []).map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role?.name?.toLowerCase() || 'staff',
        firstName: user.firstname || '',
        lastName: user.lastname || '',
        isActive: !user.blocked,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      }));

      setStaff(staffMembers);
    } catch (error) {
      console.error('Failed to fetch staff:', error);
      setStaff([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      let roleId: number | undefined;
      const roleMap: { [key: string]: number } = {
        staff: 1,
        manager: 2,
        admin: 3,
      };

      if (roles.length > 0) {
        const roleName = formData.role.charAt(0).toUpperCase() + formData.role.slice(1).toLowerCase();
        const foundRole = roles.find(r => r.name === roleName);
        if (foundRole) {
          roleId = foundRole.id;
        }
      }

      if (!roleId) {
        roleId = roleMap[formData.role];
      }

      await userApi.createUserWithRole({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: roleId,
        firstname: formData.firstName,
        lastname: formData.lastName,
      });

      setShowAddModal(false);
      setFormData({
        username: '',
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        role: 'staff'
      });

      fetchStaff();
      alert('Staff member created successfully!');
    } catch (error: any) {
      console.error('Failed to create staff:', error);
      const errorMessage = error.response?.data?.error?.message || error.message || 'Failed to create staff member';
      alert(`Failed to create staff: ${errorMessage}`);
    }
  };

  const handleViewStaff = (staffMember: StaffMember) => {
    setSelectedStaff(staffMember);
    setShowViewModal(true);
  };

  const handleEditStaffClick = (staffMember: StaffMember) => {
    setSelectedStaff(staffMember);
    setEditFormData({
      username: staffMember.username,
      email: staffMember.email,
      firstName: staffMember.firstName || '',
      lastName: staffMember.lastName || '',
      role: staffMember.role,
      blocked: !staffMember.isActive
    });
    setShowEditModal(true);
  };

  const handleEditStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;

    try {
      // Update user without role field (Strapi may not allow role updates via regular user endpoint)
      await userApi.updateUser(selectedStaff.id, {
        username: editFormData.username,
        email: editFormData.email,
        firstname: editFormData.firstName,
        lastname: editFormData.lastName,
        blocked: editFormData.blocked
      } as any);

      setShowEditModal(false);
      setSelectedStaff(null);
      fetchStaff();
      alert('Staff member updated successfully!');
    } catch (error: any) {
      console.error('Failed to update staff:', error);
      const errorMessage = error.response?.data?.error?.message || error.message || 'Failed to update staff member';
      alert(`Failed to update staff: ${errorMessage}`);
    }
  };

  const handleDeleteStaffClick = (staffMember: StaffMember) => {
    setSelectedStaff(staffMember);
    setShowDeleteModal(true);
  };

  const handleDeleteStaff = async () => {
    if (!selectedStaff) return;

    try {
      await userApi.deleteUser(selectedStaff.id);
      setShowDeleteModal(false);
      setSelectedStaff(null);
      fetchStaff();
      alert('Staff member deleted successfully');
    } catch (error) {
      console.error('Failed to delete staff:', error);
      alert('Failed to delete staff member');
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'error';
      case 'manager': return 'warning';
      case 'staff': return 'primary';
      default: return 'primary';
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrator';
      case 'manager': return 'Manager';
      case 'staff': return 'Staff';
      default: return role;
    }
  };

  const filteredStaff = staff.filter(staffMember => {
    const matchesSearch =
      staffMember.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staffMember.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${staffMember.firstName} ${staffMember.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || staffMember.role === roleFilter;
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && staffMember.isActive) ||
      (statusFilter === 'inactive' && !staffMember.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const stats = {
    total: staff.length,
    admin: staff.filter(s => s.role === 'admin' || s.role === 'administrator').length,
    manager: staff.filter(s => s.role === 'manager').length,
    staff: staff.filter(s => s.role === 'staff').length
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px' }}>
        <div style={{
          width: '3rem',
          height: '3rem',
          border: '2px solid var(--primary-600)',
          borderTop: '2px solid transparent',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div>
          <PageTitle>Staff Management</PageTitle>
          <PageSubtitle>Manage staff accounts and permissions</PageSubtitle>
        </div>
        <HeaderActions>
          <PrimaryButton onClick={() => setShowAddModal(true)}>
            <UserPlus size={16} />
            Add Staff
          </PrimaryButton>
        </HeaderActions>
      </PageHeader>

      {/* Summary Cards */}
      <SummaryCards>
        <SummaryCard>
          <SummaryIcon>
            <Users size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.total}</SummaryValue>
          <SummaryLabel>Total Staff</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Shield size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.admin}</SummaryValue>
          <SummaryLabel>Administrators</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Shield size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.manager}</SummaryValue>
          <SummaryLabel>Managers</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Users size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.staff}</SummaryValue>
          <SummaryLabel>Staff Members</SummaryLabel>
        </SummaryCard>
      </SummaryCards>

      {/* Filters */}
      <FiltersSection>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon />
            <SearchInput
              type="text"
              placeholder="Search staff..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Role
            </label>
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Administrator</option>
              <option value="manager">Manager</option>
              <option value="staff">Staff</option>
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Status
            </label>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </FiltersGrid>
      </FiltersSection>

      {/* Staff Table */}
      <StaffTable>
        <Table>
          <TableHeader>
            <tr>
              <TableHeaderCell>Staff Member</TableHeaderCell>
              <TableHeaderCell>Contact</TableHeaderCell>
              <TableHeaderCell>Role</TableHeaderCell>
              <TableHeaderCell>Permissions</TableHeaderCell>
              <TableHeaderCell>Last Login</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell style={{ textAlign: 'right' }}>Actions</TableHeaderCell>
            </tr>
          </TableHeader>
          <tbody>
            {filteredStaff.map((staffMember) => (
              <TableRow key={staffMember.id}>
                <TableCell>
                  <StaffInfo>
                    <StaffAvatar>
                      {staffMember.firstName?.[0] || staffMember.username[0]?.toUpperCase() || 'U'}
                      {staffMember.lastName?.[0] || ''}
                    </StaffAvatar>
                    <div>
                      <StaffName>
                        {staffMember.firstName && staffMember.lastName
                          ? `${staffMember.firstName} ${staffMember.lastName}`
                          : staffMember.username}
                      </StaffName>
                      <StaffEmail>
                        @{staffMember.username}
                      </StaffEmail>
                    </div>
                  </StaffInfo>
                </TableCell>
                <TableCell>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ fontSize: '0.875rem' }}>{staffMember.email}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge $variant={getRoleBadgeVariant(staffMember.role)}>
                    {getRoleDisplayName(staffMember.role)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    {rolePermissions[staffMember.role as keyof typeof rolePermissions]?.join(', ')}
                  </div>
                </TableCell>
                <TableCell>
                  {staffMember.lastLogin ? new Date(staffMember.lastLogin).toLocaleDateString() : 'Never'}
                </TableCell>
                <TableCell>
                  <Badge $variant={staffMember.isActive ? 'success' : 'error'}>
                    {staffMember.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <ActionButtons>
                    <IconButton
                      title="View staff"
                      onClick={() => handleViewStaff(staffMember)}
                    >
                      <Eye size={16} />
                    </IconButton>
                    <IconButton
                      title="Edit staff"
                      onClick={() => handleEditStaffClick(staffMember)}
                    >
                      <Edit size={16} />
                    </IconButton>
                    <IconButton
                      title="Delete staff"
                      onClick={() => handleDeleteStaffClick(staffMember)}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </ActionButtons>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>

        {filteredStaff.length === 0 && (
          <EmptyState>
            <Users />
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No staff members found</h3>
            <p>No staff members match your current filters.</p>
          </EmptyState>
        )}
      </StaffTable>

      {/* Add Staff Modal */}
      {showAddModal && (
        <ModalOverlay onClick={() => setShowAddModal(false)}>
          <ModalContainer onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Add New Staff Member</ModalTitle>
              <CloseButton onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <form onSubmit={handleAddStaff}>
              <ModalBody>
                <FormGroup>
                  <Label>First Name</Label>
                  <Input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Last Name</Label>
                  <Input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Username *</Label>
                  <Input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Password *</Label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    minLength={6}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Role *</Label>
                  <ModalSelect
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="staff">Staff</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Administrator</option>
                  </ModalSelect>
                </FormGroup>
              </ModalBody>
              <ModalFooter>
                <ActionButton type="button" onClick={() => setShowAddModal(false)}>
                  Cancel
                </ActionButton>
                <PrimaryButton type="submit">
                  Create Staff Member
                </PrimaryButton>
              </ModalFooter>
            </form>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* View Staff Modal */}
      {showViewModal && selectedStaff && (
        <ModalOverlay onClick={() => setShowViewModal(false)}>
          <ModalContainer onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Staff Details</ModalTitle>
              <CloseButton onClick={() => setShowViewModal(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <ModalBody>
              <InfoRow>
                <InfoLabel>Name</InfoLabel>
                <InfoValue>
                  {selectedStaff.firstName && selectedStaff.lastName
                    ? `${selectedStaff.firstName} ${selectedStaff.lastName}`
                    : selectedStaff.username}
                </InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Username</InfoLabel>
                <InfoValue>@{selectedStaff.username}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Email</InfoLabel>
                <InfoValue>{selectedStaff.email}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Role</InfoLabel>
                <InfoValue>
                  <Badge $variant={getRoleBadgeVariant(selectedStaff.role)}>
                    {getRoleDisplayName(selectedStaff.role)}
                  </Badge>
                </InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Status</InfoLabel>
                <InfoValue>
                  <Badge $variant={selectedStaff.isActive ? 'success' : 'error'}>
                    {selectedStaff.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Last Login</InfoLabel>
                <InfoValue>
                  {selectedStaff.lastLogin ? new Date(selectedStaff.lastLogin).toLocaleString() : 'Never'}
                </InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Created</InfoLabel>
                <InfoValue>{new Date(selectedStaff.createdAt).toLocaleDateString()}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Permissions</InfoLabel>
                <InfoValue style={{ fontSize: '0.75rem' }}>
                  {rolePermissions[selectedStaff.role as keyof typeof rolePermissions]?.join(', ')}
                </InfoValue>
              </InfoRow>
            </ModalBody>
            <ModalFooter>
              <ActionButton onClick={() => setShowViewModal(false)}>
                Close
              </ActionButton>
            </ModalFooter>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* Edit Staff Modal */}
      {showEditModal && selectedStaff && (
        <ModalOverlay onClick={() => setShowEditModal(false)}>
          <ModalContainer onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Edit Staff Member</ModalTitle>
              <CloseButton onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <form onSubmit={handleEditStaff}>
              <ModalBody>
                <FormGroup>
                  <Label>First Name</Label>
                  <Input
                    type="text"
                    value={editFormData.firstName}
                    onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Last Name</Label>
                  <Input
                    type="text"
                    value={editFormData.lastName}
                    onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Username *</Label>
                  <Input
                    type="text"
                    value={editFormData.username}
                    onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Role *</Label>
                  <ModalSelect
                    value={editFormData.role}
                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                    disabled
                  >
                    <option value="staff">Staff</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Administrator</option>
                  </ModalSelect>
                  <small style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                    Role cannot be changed after creation
                  </small>
                </FormGroup>
                <FormGroup>
                  <Label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editFormData.blocked}
                      onChange={(e) => setEditFormData({ ...editFormData, blocked: e.target.checked })}
                    />
                    Block this user
                  </Label>
                </FormGroup>
              </ModalBody>
              <ModalFooter>
                <ActionButton type="button" onClick={() => setShowEditModal(false)}>
                  Cancel
                </ActionButton>
                <PrimaryButton type="submit">
                  Update Staff Member
                </PrimaryButton>
              </ModalFooter>
            </form>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedStaff && (
        <ConfirmDialog
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteStaff}
          title="Delete Staff Member"
          message={`Are you sure you want to delete ${selectedStaff.firstName && selectedStaff.lastName ? `${selectedStaff.firstName} ${selectedStaff.lastName}` : selectedStaff.username}? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
        />
      )}
    </div>
  );
};