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
  Calendar,
  X
} from 'lucide-react';
import { orderApi } from '../../api';
import type { Order, StrapiResponse } from '../../types';
import { format, startOfDay, endOfDay } from 'date-fns';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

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
  max-width: 600px;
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

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<string>('');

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

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setViewModalOpen(true);
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.attributes.payment_status || 'pending');
    setEditModalOpen(true);
  };

  const handleDeleteOrder = (order: Order) => {
    setSelectedOrder(order);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedOrder) {
      try {
        const idToDelete = selectedOrder.documentId || selectedOrder.id;
        await orderApi.deleteOrder(idToDelete);
        setOrders(prev => prev.filter(o => o.id !== selectedOrder.id));
        setDeleteModalOpen(false);
        setSelectedOrder(null);
      } catch (error) {
        console.error('Failed to delete order:', error);
        alert('Failed to delete order');
      }
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrder) {
      try {
        const idToUpdate = selectedOrder.documentId || selectedOrder.id;
        await orderApi.updateOrderStatus(idToUpdate, editStatus as any);
        setOrders(prev => prev.map(o =>
          o.id === selectedOrder.id
            ? { ...o, attributes: { ...o.attributes, payment_status: editStatus } }
            : o
        ));
        setEditModalOpen(false);
        setSelectedOrder(null);
      } catch (error) {
        console.error('Failed to update order status:', error);
        alert('Failed to update order status');
      }
    }
  };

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
          <SummaryValue>ETB {stats.totalRevenue.toLocaleString()}</SummaryValue>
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
                  ETB {order.attributes?.total_amount || 0}
                </TableCell>
                <TableCell>
                  <StatusBadge $status={order.attributes?.payment_status || 'pending'}>
                    {order.attributes?.payment_status || 'pending'}
                  </StatusBadge>
                </TableCell>
                <TableCell>
                  <ActionButtons>
                    <IconButton title="View order" onClick={() => handleViewOrder(order)}>
                      <Eye size={16} />
                    </IconButton>
                    <IconButton title="Edit order" onClick={() => handleEditOrder(order)}>
                      <MoreVertical size={16} />
                    </IconButton>
                    <IconButton title="Delete order" onClick={() => handleDeleteOrder(order)}>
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
          </EmptyState>
        )}
      </OrdersTable>

      {/* View Modal */}
      {viewModalOpen && selectedOrder && (
        <ModalOverlay onClick={() => setViewModalOpen(false)}>
          <ModalContainer onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Order {selectedOrder.attributes?.order_number || ''}</ModalTitle>
              <CloseButton onClick={() => setViewModalOpen(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <ModalBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Date</div>
                    <div style={{ fontWeight: 500 }}>{format(new Date(selectedOrder.attributes.createdAt), 'MMM dd, yyyy HH:mm')}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Status</div>
                    <StatusBadge $status={selectedOrder.attributes.payment_status}>
                      {selectedOrder.attributes.payment_status}
                    </StatusBadge>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Total</div>
                    <div style={{ fontWeight: 700, fontSize: '1.125rem' }}>ETB {selectedOrder.attributes.total_amount}</div>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Customer</h4>
                  <div style={{ background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: '0.375rem' }}>
                    <div style={{ fontWeight: 600 }}>{selectedOrder.attributes.customer?.data?.attributes?.first_name} {selectedOrder.attributes.customer?.data?.attributes?.last_name}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selectedOrder.attributes.customer?.data?.attributes?.email}</div>
                    {selectedOrder.attributes.customer?.data?.attributes?.phone && (
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selectedOrder.attributes.customer?.data?.attributes?.phone}</div>
                    )}
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Items</h4>
                  <div style={{ border: '1px solid var(--border-color)', borderRadius: '0.375rem', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead style={{ background: 'var(--bg-tertiary)' }}>
                        <tr>
                          <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Product</th>
                          <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Qty</th>
                          <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.attributes.order_items?.data?.map((item: any) => (
                          <tr key={item.id} style={{ borderTop: '1px solid var(--border-color)' }}>
                            <td style={{ padding: '0.5rem', fontSize: '0.875rem' }}>
                              {item.attributes.product_variant?.data?.attributes?.product?.data?.attributes?.name || 'Product'}
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                                {item.attributes.product_variant?.data?.attributes?.size} / {item.attributes.product_variant?.data?.attributes?.color}
                              </div>
                            </td>
                            <td style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.875rem' }}>{item.attributes.quantity}</td>
                            <td style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.875rem' }}>ETB {item.attributes.total_price}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <ActionButton onClick={() => setViewModalOpen(false)}>Close</ActionButton>
              <PrimaryButton onClick={() => {
                setViewModalOpen(false);
                handleEditOrder(selectedOrder);
              }}>Edit Status</PrimaryButton>
            </ModalFooter>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <ModalOverlay onClick={() => setEditModalOpen(false)}>
          <ModalContainer onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Update Order Status</ModalTitle>
              <CloseButton onClick={() => setEditModalOpen(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <form onSubmit={handleUpdateStatus}>
              <ModalBody>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Payment Status</label>
                  <Select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </Select>
                </div>
              </ModalBody>
              <ModalFooter>
                <ActionButton type="button" onClick={() => setEditModalOpen(false)}>Cancel</ActionButton>
                <PrimaryButton type="submit">Update Status</PrimaryButton>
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
        title="Delete Order"
        message={`Are you sure you want to delete Order #${selectedOrder?.attributes?.order_number}? This action cannot be undone.`}
        confirmText="Delete Order"
        variant="danger"
      />
    </div>
  );
};