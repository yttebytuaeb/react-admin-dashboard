import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Search, Filter, Mail, Phone, Eye, MoreVertical, Users, Download } from 'lucide-react';
import { customerApi } from '../../api/customer';
import type { Customer, StrapiResponse } from '../../types';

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

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response: StrapiResponse<Customer[]> = await customerApi.getCustomers({
        populate: 'orders',
        sort: `${sortBy}:asc`
      });
      setCustomers(response.data);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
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
      customer.attributes.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSegment = segmentFilter === 'all' || getCustomerSegment(customer) === segmentFilter;
    
    return matchesSearch && matchesSegment;
  });

  const stats = {
    total: customers.length,
    vip: customers.filter(c => getCustomerSegment(c) === 'VIP').length,
    premium: customers.filter(c => getCustomerSegment(c) === 'Premium').length,
    new: customers.filter(c => getCustomerSegment(c) === 'New').length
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
          <PageTitle>Customers</PageTitle>
          <PageSubtitle>Manage your customer relationships</PageSubtitle>
        </div>
        <HeaderActions>
          <ActionButton>
            <Download size={16} />
            Export
          </ActionButton>
        </HeaderActions>
      </PageHeader>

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
              placeholder="Search customers..."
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
              <option value="name">Name</option>
              <option value="total_spent">Total Spent</option>
              <option value="total_orders">Order Count</option>
              <option value="createdAt">Join Date</option>
            </Select>
          </div>

          <ActionButton onClick={fetchCustomers}>
            <Filter size={16} />
            Apply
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
              <TableHeaderCell style={{ textAlign: 'right' }}>Actions</TableHeaderCell>
            </tr>
          </TableHeader>
          <tbody>
            {filteredCustomers.map((customer) => {
              const segment = getCustomerSegment(customer);
              
              return (
                <TableRow key={customer.id}>
                  <TableCell>
                    <CustomerInfo>
                      <CustomerAvatar>
                        {customer.attributes.first_name?.[0]}{customer.attributes.last_name?.[0]}
                      </CustomerAvatar>
                      <div>
                        <CustomerName>
                          {customer.attributes.first_name} {customer.attributes.last_name}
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
                        <IconButton title="Call customer">
                          <Phone size={16} />
                        </IconButton>
                      )}
                      <IconButton title="Email customer">
                        <Mail size={16} />
                      </IconButton>
                    </div>
                  </TableCell>
                  <TableCell>{customer.attributes.total_orders || 0}</TableCell>
                  <TableCell>${customer.attributes.total_spent || 0}</TableCell>
                  <TableCell>
                    <Badge $variant={getSegmentBadgeVariant(segment)}>
                      {segment}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {customer.attributes.last_order_date ? 
                      new Date(customer.attributes.last_order_date).toLocaleDateString() : 
                      'Never'
                    }
                  </TableCell>
                  <TableCell>
                    <ActionButtons>
                      <IconButton title="View customer">
                        <Eye size={16} />
                      </IconButton>
                      <IconButton title="More options">
                        <MoreVertical size={16} />
                      </IconButton>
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
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No customers found</h3>
            <p>No customers match your current filters.</p>
          </EmptyState>
        )}
      </CustomersTable>
    </div>
  );
};