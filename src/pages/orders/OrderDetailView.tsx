import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Edit, Printer, Mail, MoreVertical } from 'lucide-react';
import { orderApi } from '../../api/order';
import type { Order, StrapiResponse } from '../../types';
import { format } from 'date-fns';

const PageHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 2rem;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  padding: 0.5rem;
  color: var(--gray-500);
  background: none;
  border: none;
  cursor: pointer;
  border-radius: 0.375rem;
  
  &:hover {
    background: var(--gray-100);
    color: var(--gray-700);
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border: 1px solid var(--gray-300);
  border-radius: 0.375rem;
  background: white;
  color: var(--gray-700);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--gray-50);
    border-color: var(--gray-400);
  }
  
  svg {
    margin-right: 0.5rem;
    width: 1rem;
    height: 1rem;
  }
`;

const OrderContainer = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
`;

const OrderSection = styled.section`
  background: white;
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--gray-900);
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--gray-200);
`;

const StatusBadge = styled.span<{ $status: string }>`
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  
  ${props => {
    switch (props.$status) {
      case 'paid':
        return 'background: var(--success-100); color: var(--success-700); border: 1px solid var(--success-200);';
      case 'pending':
        return 'background: var(--warning-100); color: var(--warning-700); border: 1px solid var(--warning-200);';
      case 'failed':
        return 'background: var(--error-100); color: var(--error-700); border: 1px solid var(--error-200);';
      case 'refunded':
        return 'background: var(--primary-100); color: var(--primary-700); border: 1px solid var(--primary-200);';
      default:
        return 'background: var(--gray-100); color: var(--gray-700); border: 1px solid var(--gray-200);';
    }
  }}
`;

const OrderItemsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  
  th {
    text-align: left;
    padding: 0.75rem;
    border-bottom: 1px solid var(--gray-200);
    font-weight: 500;
    color: var(--gray-600);
    font-size: 0.875rem;
  }
  
  td {
    padding: 1rem 0.75rem;
    border-bottom: 1px solid var(--gray-100);
  }
  
  tr:last-child td {
    border-bottom: none;
  }
`;

const ProductCell = styled.td`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const ProductImage = styled.div`
  width: 3rem;
  height: 3rem;
  border-radius: 0.375rem;
  background: var(--gray-200);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-400);
`;

const TotalsTable = styled.table`
  width: 100%;
  
  tr:not(:last-child) td {
    padding-bottom: 0.5rem;
  }
  
  tr:last-child {
    border-top: 1px solid var(--gray-200);
    
    td {
      padding-top: 0.75rem;
      font-weight: 600;
      font-size: 1.125rem;
    }
  }
  
  td:last-child {
    text-align: right;
  }
`;

const AddressBox = styled.div`
  padding: 1rem;
  background: var(--gray-50);
  border-radius: 0.375rem;
  border: 1px solid var(--gray-200);
  
  p {
    margin: 0.25rem 0;
    line-height: 1.4;
  }
`;

const NotesBox = styled.div`
  padding: 1rem;
  background: var(--gray-50);
  border-radius: 0.375rem;
  border: 1px solid var(--gray-200);
  font-style: italic;
  color: var(--gray-600);
`;

export const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response: StrapiResponse<Order> = await orderApi.getOrderById(Number(id));
      setOrder(response.data);
    } catch (error) {
      console.error('Failed to fetch order:', error);
      alert('Failed to load order');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: Order['attributes']['payment_status']) => {
    if (!order) return;
    
    try {
      await orderApi.updateOrderStatus(order.id, newStatus);
      // Refresh order data
      fetchOrder();
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert('Failed to update order status');
    }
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

  if (!order) {
    return <div>Order not found</div>;
  }

  const orderAttributes = order.attributes;
  const customer = orderAttributes.customer?.data;
  const orderItems = orderAttributes.order_items?.data || [];

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <BackButton onClick={() => navigate('/orders')}>
            <ArrowLeft size={20} />
          </BackButton>
          <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'var(--gray-900)' }}>
              Order {orderAttributes.order_number}
            </h1>
            <p style={{ color: 'var(--gray-500)' }}>
              {format(new Date(orderAttributes.createdAt), 'MMMM dd, yyyy')}
            </p>
          </div>
        </div>
        
        <HeaderActions>
          <StatusBadge $status={orderAttributes.payment_status}>
            {orderAttributes.payment_status}
          </StatusBadge>
          
          <ActionButton>
            <Mail size={16} />
            Email
          </ActionButton>
          <ActionButton>
            <Printer size={16} />
            Print
          </ActionButton>
          <ActionButton>
            <Edit size={16} />
            Edit
          </ActionButton>
          <ActionButton>
            <MoreVertical size={16} />
          </ActionButton>
        </HeaderActions>
      </PageHeader>

      <OrderContainer>
        {/* Left Column - Order Details */}
        <div>
          {/* Order Items */}
          <OrderSection>
            <SectionTitle>Order Items</SectionTitle>
            <OrderItemsTable>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {orderItems.map((item) => (
                  <tr key={item.id}>
                    <ProductCell>
                      <ProductImage>
                        {/* Product image would go here */}
                        📦
                      </ProductImage>
                      <div>
                        <div style={{ fontWeight: '500' }}>
                          {item.attributes.product_variant?.data?.attributes.product?.data?.attributes.name || 'Product'}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                          {item.attributes.product_variant?.data?.attributes.size} / {item.attributes.product_variant?.data?.attributes.color}
                        </div>
                      </div>
                    </ProductCell>
                    <td>${item.attributes.unit_price}</td>
                    <td>{item.attributes.quantity}</td>
                    <td style={{ fontWeight: '500' }}>${item.attributes.total_price}</td>
                  </tr>
                ))}
              </tbody>
            </OrderItemsTable>
          </OrderSection>

          {/* Order Notes */}
          {(orderAttributes.customer_notes || orderAttributes.internal_notes) && (
            <OrderSection>
              <SectionTitle>Order Notes</SectionTitle>
              {orderAttributes.customer_notes && (
                <div style={{ marginBottom: '1rem' }}>
                  <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Customer Notes:</strong>
                  <NotesBox>{orderAttributes.customer_notes}</NotesBox>
                </div>
              )}
              {orderAttributes.internal_notes && (
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Internal Notes:</strong>
                  <NotesBox>{orderAttributes.internal_notes}</NotesBox>
                </div>
              )}
            </OrderSection>
          )}
        </div>

        {/* Right Column - Order Summary */}
        <div>
          {/* Order Summary */}
          <OrderSection>
            <SectionTitle>Order Summary</SectionTitle>
            <TotalsTable>
              <tbody>
                <tr>
                  <td>Subtotal:</td>
                  <td>${orderAttributes.total_amount}</td>
                </tr>
                <tr>
                  <td>Shipping:</td>
                  <td>$0.00</td>
                </tr>
                <tr>
                  <td>Tax:</td>
                  <td>$0.00</td>
                </tr>
                <tr>
                  <td>Total:</td>
                  <td>${orderAttributes.total_amount}</td>
                </tr>
              </tbody>
            </TotalsTable>
          </OrderSection>

          {/* Customer Information */}
          <OrderSection>
            <SectionTitle>Customer Information</SectionTitle>
            {customer ? (
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
                    {customer.attributes.first_name} {customer.attributes.last_name}
                  </strong>
                  <div style={{ color: 'var(--gray-600)' }}>{customer.attributes.email}</div>
                  {customer.attributes.phone && (
                    <div style={{ color: 'var(--gray-600)' }}>{customer.attributes.phone}</div>
                  )}
                </div>
                
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                  {customer.attributes.total_orders || 0} orders • ${customer.attributes.total_spent || 0} spent
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--gray-500)', fontStyle: 'italic' }}>
                Customer information not available
              </div>
            )}
          </OrderSection>

          {/* Shipping Address */}
          <OrderSection>
            <SectionTitle>Shipping Address</SectionTitle>
            <AddressBox>
              <p><strong>{orderAttributes.shipping_address.firstName} {orderAttributes.shipping_address.lastName}</strong></p>
              <p>{orderAttributes.shipping_address.street}</p>
              <p>{orderAttributes.shipping_address.city}, {orderAttributes.shipping_address.state} {orderAttributes.shipping_address.zipCode}</p>
              <p>{orderAttributes.shipping_address.country}</p>
              {orderAttributes.shipping_address.phone && (
                <p style={{ marginTop: '0.5rem' }}>📞 {orderAttributes.shipping_address.phone}</p>
              )}
            </AddressBox>
          </OrderSection>

          {/* Order Actions */}
          <OrderSection>
            <SectionTitle>Order Actions</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                onClick={() => handleStatusUpdate('paid')}
                style={{
                  padding: '0.75rem 1rem',
                  background: 'var(--success-500)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                Mark as Paid
              </button>
              <button
                onClick={() => handleStatusUpdate('pending')}
                style={{
                  padding: '0.75rem 1rem',
                  background: 'var(--warning-500)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                Mark as Pending
              </button>
              <button
                onClick={() => handleStatusUpdate('refunded')}
                style={{
                  padding: '0.75rem 1rem',
                  background: 'var(--primary-500)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                Process Refund
              </button>
            </div>
          </OrderSection>
        </div>
      </OrderContainer>
    </div>
  );
};