// Orders.tsx - UPDATED
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  MoreVertical,
  ShoppingCart,
  Download,
  Calendar
} from 'lucide-react';
import { orderApi } from '../../api';
import type { Order, StrapiResponse } from '../../types';
import { format, startOfDay, endOfDay } from 'date-fns';

// ... (your existing styled components remain the same) ...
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

const OrdersTable = styled.div`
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

const CustomerInfo = styled.div`
  display: flex;
  flex-direction: column;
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

const StatusBadge = styled.span<{ $status: string }>`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  
  ${props => {
    switch (props.$status) {
      case 'paid':
        return 'background: var(--success-100); color: var(--success-700);';
      case 'pending':
        return 'background: var(--warning-100); color: var(--warning-700);';
      case 'failed':
        return 'background: var(--error-100); color: var(--error-700);';
      case 'refunded':
        return 'background: var(--primary-100); color: var(--primary-700);';
      default:
        return 'background: var(--gray-100); color: var(--gray-700);';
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

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const params: any = {
        populate: '*',
        pagination: { pageSize: 50 },
        sort: 'createdAt:desc'
      };

      if (searchTerm) {
        params.filters = {
          $or: [
            { order_number: { $containsi: searchTerm } },
            { 'customer.email': { $containsi: searchTerm } }
          ]
        };
      }

      if (statusFilter !== 'all') {
        params.filters = {
          ...params.filters,
          payment_status: statusFilter
        };
      }

      // Date filter logic
      if (dateFilter !== 'all') {
        const now = new Date();
        let startDate = new Date();
        
        switch (dateFilter) {
          case 'today':
            startDate.setHours(0, 0, 0, 0);
            break;
          case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
          case 'month':
            startDate.setMonth(now.getMonth() - 1);
            break;
        }

        params.filters = {
          ...params.filters,
          createdAt: { $gte: startDate.toISOString() }
        };
      }

      const response: StrapiResponse<Order[]> = await orderApi.getOrders(params);
      setOrders(response.data || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getOrderStats = () => {
    const totalRevenue = orders.reduce((sum, order) => sum + (order.attributes?.total_amount || 0), 0);
    const pendingOrders = orders.filter(order => order.attributes?.payment_status === 'pending').length;
    
    // Calculate today's orders dynamically
    const today = new Date();
    const startOfToday = startOfDay(today);
    const endOfToday = endOfDay(today);
    
    const todaysOrders = orders.filter(order => {
      const orderDate = new Date(order.attributes?.createdAt || '');
      return orderDate >= startOfToday && orderDate <= endOfToday;
    }).length;
    
    return { 
      totalRevenue, 
      pendingOrders, 
      totalOrders: orders.length,
      todaysOrders 
    };
  };

  const stats = getOrderStats();

  // ... (loading state remains the same) ...

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div>
          <PageTitle>Orders</PageTitle>
          <PageSubtitle>Manage customer orders and payments</PageSubtitle>
        </div>
        <HeaderActions>
          <ActionButton>
            <Download size={16} />
            Export
          </ActionButton>
          <Link to="/orders/new">
            <PrimaryButton>
              <Plus size={16} />
              Create Order
            </PrimaryButton>
          </Link>
        </HeaderActions>
      </PageHeader>

      {/* Summary Cards - UPDATED */}
      <SummaryCards>
        <SummaryCard>
          <SummaryIcon>
            <ShoppingCart size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.totalOrders}</SummaryValue>
          <SummaryLabel>Total Orders</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <ShoppingCart size={20} />
          </SummaryIcon>
          <SummaryValue>${stats.totalRevenue.toLocaleString()}</SummaryValue>
          <SummaryLabel>Total Revenue</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <ShoppingCart size={20} />
          </SummaryIcon>
          <SummaryValue>{stats.pendingOrders}</SummaryValue>
          <SummaryLabel>Pending Orders</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Calendar size={20} />
          </SummaryIcon>
          {/* UPDATED: Using dynamic count instead of hardcoded 24 */}
          <SummaryValue>{stats.todaysOrders}</SummaryValue>
          <SummaryLabel>Today's Orders</SummaryLabel>
        </SummaryCard>
      </SummaryCards>

      {/* Filters */}
      <FiltersSection>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon />
            <SearchInput
              type="text"
              placeholder="Search orders or customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fetchOrders()}
            />
          </SearchContainer>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Status
            </label>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Date
            </label>
            <Select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </Select>
          </div>

          <ActionButton onClick={fetchOrders}>
            <Filter size={16} />
            Apply
          </ActionButton>
        </FiltersGrid>
      </FiltersSection>

      {/* Orders Table */}
      <OrdersTable>
        <Table>
          <TableHeader>
            <tr>
              <TableHeaderCell>Order</TableHeaderCell>
              <TableHeaderCell>Customer</TableHeaderCell>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell>Items</TableHeaderCell>
              <TableHeaderCell>Total</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell style={{ textAlign: 'right' }}>Actions</TableHeaderCell>
            </tr>
          </TableHeader>
          <tbody>
            {orders.filter(Boolean).map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                    {order.attributes?.order_number || `Order #${order.id}`}
                  </div>
                </TableCell>
                <TableCell>
                  <CustomerInfo>
                    <CustomerName>
                      {order.attributes?.customer?.data?.attributes?.first_name || 'Unknown'} {order.attributes?.customer?.data?.attributes?.last_name || 'Customer'}
                    </CustomerName>
                    <CustomerEmail>
                      {order.attributes?.customer?.data?.attributes?.email || 'No email'}
                    </CustomerEmail>
                  </CustomerInfo>
                </TableCell>
                <TableCell>
                  {order.attributes?.createdAt ? format(new Date(order.attributes.createdAt), 'MMM dd, yyyy') : 'Unknown date'}
                </TableCell>
                <TableCell>
                  {order.attributes?.order_items?.data?.length || 0} items
                </TableCell>
                <TableCell style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                  ${order.attributes?.total_amount || 0}
                </TableCell>
                <TableCell>
                  <StatusBadge $status={order.attributes?.payment_status || 'pending'}>
                    {order.attributes?.payment_status || 'pending'}
                  </StatusBadge>
                </TableCell>
                <TableCell>
                  <ActionButtons>
                    <Link to={`/orders/${order.id}`}>
                      <IconButton title="View order">
                        <Eye size={16} />
                      </IconButton>
                    </Link>
                    <IconButton title="More options">
                      <MoreVertical size={16} />
                    </IconButton>
                  </ActionButtons>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>

        {orders.length === 0 && (
          <EmptyState>
            <ShoppingCart />
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No orders</h3>
            <p>Get started by creating a new order.</p>
            {/* REMOVED: Duplicate Create Order button from empty state */}
          </EmptyState>
        )}
      </OrdersTable>
    </div>
  );
};