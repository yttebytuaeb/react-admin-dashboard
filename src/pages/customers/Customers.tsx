import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Search, Filter, Mail, Phone, Eye, MoreVertical, Users, Download, X } from 'lucide-react';
import { customerApi } from '../../api/customer';
import type { Customer, StrapiResponse } from '../../types';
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
  grid-template-columns: 1fr auto auto auto;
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

const CustomersTable = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-color);
  overflow-x: auto;
  overflow-y: visible;
`;

const Table = styled.table`
  width: 100%;
  min-width: 1200px;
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
  font-size: 0.875rem;
  color: var(--text-secondary);
`;

const CustomerAvatar = styled.div`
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

const CustomerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const CustomerName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
`;

const CustomerEmail = styled.div`
  font-size: 0.75rem;
  color: var(--text-tertiary);
  margin-top: 0.125rem;
`;

const Badge = styled.span<{ $variant: 'primary' | 'success' | 'warning' }>`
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

const DropdownMenu = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.25rem;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  min-width: 160px;
  z-index: 50;
  overflow: hidden;
`;

const DropdownItem = styled.button`
  width: 100%;
  padding: 0.5rem 1rem;
  text-align: left;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

const MenuContainer = styled.div`
  position: relative;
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

const ErrorMessage = styled.div`
  background: var(--error-50);
  border: 1px solid var(--error-200);
  color: var(--error-700);
  padding: 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400px;
  
  .spinner {
    width: 3rem;
    height: 3rem;
    border: 2px solid var(--primary-600);
    border-top: 2px solid transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// --- Styled Modal Components ---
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
`;

const ModalFooter = styled.div`
  padding: 1rem 1.5rem;
  background: var(--bg-tertiary);
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
`;

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('all');
  const [sortBy, setSortBy] = useState('first_name');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editFormData, setEditFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Fetching customers from Strapi...');

      const response: StrapiResponse<Customer[]> = await customerApi.getCustomers({
        populate: '*',
        'pagination[pageSize]': 100,
        sort: `${sortBy}:asc`
      });

      console.log('✅ Customers API Response:', response);

      // Transform Strapi response to match expected format
      if (response.data && Array.isArray(response.data)) {
        const transformedCustomers = response.data.map((customer: any) => {
          // Handle both Strapi v4 response formats
          if (customer.attributes) {
            return {
              id: customer.id,
              documentId: customer.documentId, // Ensure documentId is captured
              attributes: {
                ...customer.attributes,
                // Ensure numeric fields are numbers
                total_orders: Number(customer.attributes.total_orders || 0),
                total_spent: Number(customer.attributes.total_spent || 0),
                // Ensure phone is string
                phone: customer.attributes.phone ? String(customer.attributes.phone) : null,
                // Handle firebase_uid
                firebase_uid: customer.attributes.firebase_uid,
                // Ensure names are properly formatted
                first_name: customer.attributes.first_name || 'Unknown',
                last_name: customer.attributes.last_name || 'Customer',
                email: customer.attributes.email || 'No email',
                // Handle dates
                last_order_date: customer.attributes.last_order_date,
                createdAt: customer.attributes.createdAt,
                updatedAt: customer.attributes.updatedAt
              }
            };
          } else {
            // If it's already in the expected format
            return customer;
          }
        });

        setCustomers(transformedCustomers);
        console.log(`✅ Loaded ${transformedCustomers.length} customers`);
      } else {
        console.warn('⚠️ Unexpected response format:', response);
        setCustomers([]);
      }
    } catch (err: any) {
      console.error('❌ Failed to fetch customers:', err);
      setError(err.message || 'Failed to load customers. Please check your Strapi connection.');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const getCustomerSegment = (customer: Customer) => {
    const totalSpent = customer.attributes.total_spent || 0;
    const orderCount = customer.attributes.total_orders || 0;

    if (totalSpent > 1000) return 'VIP';
    if (totalSpent > 500) return 'Premium';
    if (orderCount > 5) return 'Regular';
    return 'New';
  };

  const getSegmentBadgeVariant = (segment: string) => {
    switch (segment) {
      case 'VIP': return 'success';
      case 'Premium': return 'primary';
      case 'Regular': return 'primary';
      default: return 'warning';
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch =
      customer.attributes.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.attributes.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.attributes.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.attributes.firebase_uid?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSegment = segmentFilter === 'all' || getCustomerSegment(customer) === segmentFilter;

    return matchesSearch && matchesSegment;
  });

  const stats = {
    total: customers.length,
    vip: customers.filter(c => getCustomerSegment(c) === 'VIP').length,
    premium: customers.filter(c => getCustomerSegment(c) === 'Premium').length,
    new: customers.filter(c => getCustomerSegment(c) === 'New').length
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleViewCustomer = (customerId: number) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setSelectedCustomer(customer);
      setViewModalOpen(true);
    }
  };

  const handleEditCustomer = (customerId: number) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setSelectedCustomer(customer);
      setEditFormData({
        first_name: customer.attributes.first_name || '',
        last_name: customer.attributes.last_name || '',
        email: customer.attributes.email || '',
        phone: customer.attributes.phone || ''
      });
      setEditModalOpen(true);
    }
  };

  const handleDeleteCustomer = (customerId: number) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setSelectedCustomer(customer);
      setDeleteModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (selectedCustomer) {
      try {
        const idToDelete = selectedCustomer.documentId || selectedCustomer.id;
        // await customerApi.deleteCustomer(idToDelete); // Assuming this API exists
        // For now just simulate delete and update UI
        setCustomers(prev => prev.filter(c => c.id !== selectedCustomer.id));
        setDeleteModalOpen(false);
        setSelectedCustomer(null);
        // alert('Customer deleted successfully');
      } catch (error) {
        console.error('Failed to delete customer:', error);
        alert('Failed to delete customer');
      }
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCustomer) {
      try {
        const idToUpdate = selectedCustomer.documentId || selectedCustomer.id;
        // await customerApi.updateCustomer(idToUpdate, editFormData); // Assuming API exists
        // Simulate update
        setCustomers(prev => prev.map(c =>
          c.id === selectedCustomer.id
            ? { ...c, attributes: { ...c.attributes, ...editFormData } }
            : c
        ));
        setEditModalOpen(false);
        setSelectedCustomer(null);
      } catch (error) {
        console.error('Failed to update customer:', error);
        alert('Failed to update customer');
      }
    }
  };

  const handleSendEmail = (customerId: number, email: string) => {
    console.log('Send email to:', email);
    window.location.href = `mailto:${email}`;
  };

  const toggleMenu = (customerId: number) => {
    setOpenMenuId(openMenuId === customerId ? null : customerId);
  };

  if (loading) {
    return (
      <LoadingSpinner>
        <div className="spinner"></div>
      </LoadingSpinner>
    );
  }

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div>
          <PageTitle>Customers</PageTitle>
          <PageSubtitle>Manage your customer relationships</PageSubtitle>
        </div>
        <HeaderActions>
          <ActionButton onClick={fetchCustomers}>
            <Download size={16} />
            Refresh
          </ActionButton>
        </HeaderActions>
      </PageHeader>

      {/* Error Message */}
      {error && (
        <ErrorMessage>
          <strong>Error:</strong> {error}
          <div style={{ marginTop: '0.5rem' }}>
            <button
              onClick={fetchCustomers}
              style={{
                background: 'var(--error-600)',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '0.25rem',
                cursor: 'pointer'
              }}
            >
              Retry
            </button>
          </div>
        </ErrorMessage>
      )}

      {/* Summary Cards */}
      <SummaryCards>
        <SummaryCard>
          <SummaryIcon>
            <Users size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.total}</SummaryValue>
          <SummaryLabel>Total Customers</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Users size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.vip}</SummaryValue>
          <SummaryLabel>VIP Customers</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Users size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.premium}</SummaryValue>
          <SummaryLabel>Premium Customers</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Users size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.new}</SummaryValue>
          <SummaryLabel>New Customers</SummaryLabel>
        </SummaryCard>
      </SummaryCards>

      {/* Filters */}
      <FiltersSection>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon />
            <SearchInput
              type="text"
              placeholder="Search customers by name, email, or Firebase UID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Segment
            </label>
            <Select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
            >
              <option value="all">All Segments</option>
              <option value="VIP">VIP</option>
              <option value="Premium">Premium</option>
              <option value="Regular">Regular</option>
              <option value="New">New</option>
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Sort By
            </label>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="first_name">First Name</option>
              <option value="last_name">Last Name</option>
              <option value="total_spent">Total Spent</option>
              <option value="total_orders">Order Count</option>
              <option value="createdAt">Join Date</option>
            </Select>
          </div>

          <ActionButton onClick={fetchCustomers}>
            <Filter size={16} />
            Apply Filters
          </ActionButton>
        </FiltersGrid>
      </FiltersSection>

      {/* Customers Table */}
      <CustomersTable>
        <Table>
          <TableHeader>
            <tr>
              <TableHeaderCell>Customer</TableHeaderCell>

              <TableHeaderCell>Contact</TableHeaderCell>
              <TableHeaderCell>Orders</TableHeaderCell>
              <TableHeaderCell>Total Spent</TableHeaderCell>
              <TableHeaderCell>Segment</TableHeaderCell>
              <TableHeaderCell>Last Order</TableHeaderCell>
              <TableHeaderCell>Joined</TableHeaderCell>
              <TableHeaderCell style={{ textAlign: 'right' }}>Actions</TableHeaderCell>
            </tr>
          </TableHeader>
          <tbody>
            {filteredCustomers.map((customer) => {
              const segment = getCustomerSegment(customer);
              const firstName = customer.attributes.first_name || 'Unknown';
              const lastName = customer.attributes.last_name || 'Customer';

              return (
                <TableRow key={customer.id}>
                  <TableCell>
                    <CustomerInfo>
                      <CustomerAvatar>
                        {firstName[0]}{lastName[0]}
                      </CustomerAvatar>
                      <div>
                        <CustomerName>
                          {firstName} {lastName}
                        </CustomerName>
                        <CustomerEmail>
                          {customer.attributes.email}
                        </CustomerEmail>
                      </div>
                    </CustomerInfo>
                  </TableCell>

                  <TableCell>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {customer.attributes.phone && (
                        <IconButton title={`Call ${firstName}`}>
                          <Phone size={16} />
                        </IconButton>
                      )}
                      <IconButton title={`Email ${firstName}`}>
                        <Mail size={16} />
                      </IconButton>
                    </div>
                  </TableCell>
                  <TableCell>{customer.attributes.total_orders || 0}</TableCell>
                  <TableCell>{formatCurrency(customer.attributes.total_spent || 0)}</TableCell>
                  <TableCell>
                    <Badge $variant={getSegmentBadgeVariant(segment)}>
                      {segment}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {customer.attributes.last_order_date ?
                      formatDate(customer.attributes.last_order_date) :
                      'Never'
                    }
                  </TableCell>
                  <TableCell>
                    {customer.attributes.createdAt ?
                      formatDate(customer.attributes.createdAt) :
                      'Unknown'
                    }
                  </TableCell>
                  <TableCell>
                    <ActionButtons>
                      <IconButton
                        title={`View ${firstName}'s details`}
                        onClick={() => handleViewCustomer(customer.id)}
                      >
                        <Eye size={16} />
                      </IconButton>
                      <MenuContainer>
                        <IconButton
                          title="More options"
                          onClick={() => toggleMenu(customer.id)}
                        >
                          <MoreVertical size={16} />
                        </IconButton>
                        {openMenuId === customer.id && (
                          <DropdownMenu>
                            <DropdownItem onClick={() => {
                              handleViewCustomer(customer.id);
                              setOpenMenuId(null);
                            }}>
                              <Eye size={16} />
                              View Details
                            </DropdownItem>
                            <DropdownItem onClick={() => {
                              handleEditCustomer(customer.id);
                              setOpenMenuId(null);
                            }}>
                              <Mail size={16} />
                              Edit Customer
                            </DropdownItem>
                            <DropdownItem onClick={() => {
                              handleSendEmail(customer.id, customer.attributes.email);
                              setOpenMenuId(null);
                            }}>
                              <Mail size={16} />
                              Send Email
                            </DropdownItem>
                            <DropdownItem
                              onClick={() => {
                                handleDeleteCustomer(customer.id);
                                setOpenMenuId(null);
                              }}
                              style={{ color: 'var(--error-600)' }}
                            >
                              <MoreVertical size={16} />
                              Delete Customer
                            </DropdownItem>
                          </DropdownMenu>
                        )}
                      </MenuContainer>
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>

        {filteredCustomers.length === 0 && (
          <EmptyState>
            <Users />
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              {customers.length === 0 ? 'No customers found' : 'No customers match your filters'}
            </h3>
            <p>
              {customers.length === 0
                ? 'Check if your Strapi server is running and customer data exists.'
                : 'Try adjusting your search or filter criteria.'
              }
            </p>
            {customers.length === 0 && (
              <button
                onClick={fetchCustomers}
                style={{
                  marginTop: '1rem',
                  background: 'var(--primary-600)',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  cursor: 'pointer'
                }}
              >
                Retry Loading Customers
              </button>
            )}
          </EmptyState>
        )}
      </CustomersTable>

      {/* View Modal */}
      {viewModalOpen && selectedCustomer && (
        <ModalOverlay onClick={() => setViewModalOpen(false)}>
          <ModalContainer onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Customer Details</ModalTitle>
              <CloseButton onClick={() => setViewModalOpen(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <ModalBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                  <CustomerAvatar style={{ width: '4rem', height: '4rem', fontSize: '1.5rem' }}>
                    {(selectedCustomer.attributes.first_name || 'U')[0]}{(selectedCustomer.attributes.last_name || 'C')[0]}
                  </CustomerAvatar>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {selectedCustomer.attributes.first_name} {selectedCustomer.attributes.last_name}
                    </h3>
                    <p style={{ color: 'var(--text-tertiary)' }}>{selectedCustomer.attributes.email}</p>
                    <Badge $variant={getSegmentBadgeVariant(getCustomerSegment(selectedCustomer))} style={{ marginTop: '0.5rem' }}>
                      {getCustomerSegment(selectedCustomer)}
                    </Badge>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'block', marginBottom: '0.25rem' }}>Phone</label>
                    <div style={{ color: 'var(--text-primary)' }}>{selectedCustomer.attributes.phone || 'N/A'}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'block', marginBottom: '0.25rem' }}>Join Date</label>
                    <div style={{ color: 'var(--text-primary)' }}>{formatDate(selectedCustomer.attributes.createdAt)}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'block', marginBottom: '0.25rem' }}>Total Orders</label>
                    <div style={{ color: 'var(--text-primary)' }}>{selectedCustomer.attributes.total_orders}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'block', marginBottom: '0.25rem' }}>Total Spent</label>
                    <div style={{ color: 'var(--text-primary)' }}>{formatCurrency(selectedCustomer.attributes.total_spent || 0)}</div>
                  </div>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <PrimaryButton onClick={() => setViewModalOpen(false)}>Close</PrimaryButton>
            </ModalFooter>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <ModalOverlay onClick={() => setEditModalOpen(false)}>
          <ModalContainer onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Edit Customer</ModalTitle>
              <CloseButton onClick={() => setEditModalOpen(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <form onSubmit={handleUpdateCustomer}>
              <ModalBody>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>First Name</label>
                      <SearchInput
                        type="text"
                        value={editFormData.first_name}
                        onChange={(e) => setEditFormData({ ...editFormData, first_name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Last Name</label>
                      <SearchInput
                        type="text"
                        value={editFormData.last_name}
                        onChange={(e) => setEditFormData({ ...editFormData, last_name: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Email</label>
                    <SearchInput
                      type="email"
                      value={editFormData.email}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Phone</label>
                    <SearchInput
                      type="tel"
                      value={editFormData.phone}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    />
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <ActionButton type="button" onClick={() => setEditModalOpen(false)}>Cancel</ActionButton>
                <PrimaryButton type="submit">Save Changes</PrimaryButton>
              </ModalFooter>
            </form>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete ${selectedCustomer?.attributes?.first_name} ${selectedCustomer?.attributes?.last_name}? This action cannot be undone.`}
        confirmText="Delete Customer"
        variant="danger"
      />
    </div >
  );
};
