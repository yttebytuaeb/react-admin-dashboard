import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import { customerApi } from '../../api/customer';
import { orderApi } from '../../api/order';
import { productVariantApi } from '../../api/product-variant';
import { Customer, ProductVariant, Product, StrapiResponse } from '../../types';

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
  
  &:disabled {
    background: var(--text-tertiary);
    border-color: var(--text-tertiary);
    cursor: not-allowed;
  }
`;

const FormContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;

  @media (min-width: 1024px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const FormSection = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-color);
  padding: 1.5rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.5rem 0.75rem;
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

const Select = styled.select`
  width: 100%;
  padding: 0.5rem 0.75rem;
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

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  resize: vertical;
  min-height: 80px;
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
`;

const OrderItemsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1rem;
  
  th {
    text-align: left;
    padding: 0.75rem;
    border-bottom: 1px solid var(--border-color);
    font-weight: 500;
    color: var(--text-tertiary);
    font-size: 0.875rem;
  }
  
  td {
    padding: 0.75rem;
    border-bottom: 1px solid var(--border-color);
  }

  tr:last-child td {
    border-bottom: none;
  }
`;

const AddItemButton = styled.button`
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  background: var(--primary-600);
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
  margin-bottom: 1rem;
  
  &:hover {
    background: var(--primary-700);
  }
  
  svg {
    margin-right: 0.5rem;
  }
`;

const RemoveButton = styled.button`
  color: var(--error-500);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.25rem;
  
  &:hover {
    background: var(--error-50);
  }
`;

const TotalsSection = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
`;

const TotalsTable = styled.table`
  width: 300px;
  
  td {
    padding: 0.25rem 0;
  }

  td:last-child {
    text-align: right;
    font-weight: 500;
  }

  tr:last-child td {
    border-top: 1px solid var(--border-color);
    padding-top: 0.5rem;
    font-weight: 600;
    font-size: 1.125rem;
  }
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

const ErrorMessage = styled.div`
  background: var(--error-50);
  border: 1px solid var(--error-200);
  color: var(--error-700);
  padding: 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
`;

interface OrderItem {
  product_variant: number | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: Product;
  variant?: ProductVariant;
  product_name?: string;
}

const OrderForm = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    customer: '',
    payment_status: 'pending' as 'pending' | 'paid' | 'failed' | 'refunded',
    shipping_address: {
      firstName: '',
      lastName: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      phone: ''
    },
    customer_notes: '',
    internal_notes: ''
  });

  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    fetchCustomers();
    fetchVariants();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response: StrapiResponse<Customer[]> = await customerApi.getCustomers({
        populate: '*'
      });
      setCustomers(response.data || []);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      setError('Failed to load customers');
    }
  };

  const fetchVariants = async () => {
    try {
      const response: StrapiResponse<ProductVariant[]> = await productVariantApi.getVariants({
        populate: {
          product: {
            populate: ['images']
          }
        },
        pagination: { pageSize: 100 }
      });
      setVariants(response.data || []);
    } catch (error) {
      console.error('Failed to fetch product variants:', error);
      setError('Failed to load products');
    }
  };

  const addOrderItem = () => {
    setOrderItems(prev => [...prev, {
      product_variant: null,
      quantity: 1,
      unit_price: 0,
      total_price: 0
    }]);
  };

  const removeOrderItem = (index: number) => {
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };

  const updateOrderItem = (index: number, field: keyof OrderItem, value: any) => {
    setOrderItems(prev => {
      const newItems = [...prev];
      const item = { ...newItems[index] };

      if (field === 'product_variant') {
        const variantId = value ? parseInt(value) : null;
        const variant = variants.find(v => v.id === variantId);

        item.product_variant = variantId;
        item.variant = variant || undefined;
        item.product = variant?.attributes?.product?.data || undefined;
        item.unit_price = variant?.attributes?.product?.data?.attributes?.base_price || 0;
        item.total_price = item.unit_price * item.quantity;
      } else if (field === 'quantity') {
        item.quantity = value;
        item.total_price = item.unit_price * value;
      } else if (field === 'unit_price') {
        item.unit_price = value;
        item.total_price = value * item.quantity;
      } else {
        (item as any)[field] = value;
      }

      newItems[index] = item;
      return newItems;
    });
  };

  const calculateTotals = () => {
    const subtotal = orderItems.reduce((sum, item) => sum + item.total_price, 0);
    const shipping = 0; // Would be calculated based on shipping method
    const tax = subtotal * 0.1; // 10% tax for example
    const total = subtotal + shipping + tax;

    return { subtotal, shipping, tax, total };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      // Validation
      if (!formData.customer) {
        throw new Error('Please select a customer');
      }

      if (orderItems.length === 0) {
        throw new Error('Please add at least one item to the order');
      }

      const { total } = calculateTotals();

      // Prepare order items with product names
      const orderItemsWithNames = orderItems.map(item => {
        const variant = variants.find(v => v.id === item.product_variant);
        const productName = variant?.attributes?.product?.data?.attributes?.name || 'Unknown Product';

        return {
          product_variant: item.product_variant,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
          product_name: `${productName} - ${variant?.attributes?.size || 'N/A'}/${variant?.attributes?.color || 'N/A'}`
        };
      });

      const orderData = {
        data: {
          order_number: `ORD-${Math.floor(Math.random() * 1000000)}`,
          total_amount: total,
          payment_status: formData.payment_status,
          shipping_address: formData.shipping_address,
          customer_notes: formData.customer_notes,
          internal_notes: formData.internal_notes,
          order_status: "pending",
          customer: {
            connect: [parseInt(formData.customer)]
          },
          order_items: {
            create: orderItemsWithNames.map(item => ({
              quantity: item.quantity,
              unit_price: item.unit_price,
              total_price: item.total_price,
              product_name: item.product_name,
              product_variant: item.product_variant ? {
                connect: [item.product_variant]
              } : undefined
            }))
          }
        }
      };

      console.log('📦 Submitting order with customer relation:', orderData);

      await orderApi.createOrder(orderData);
      navigate('/orders');
    } catch (error: any) {
      console.error('❌ Failed to create order:', error);
      setError(error.message || 'Failed to create order. Please check the data and try again.');
    } finally {
      setSaving(false);
    }
  };

  const totals = calculateTotals();

  return (
    <FormContainer>
      <PageHeader>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <ActionButton onClick={() => navigate('/orders')}>
            <ArrowLeft size={16} />
          </ActionButton>
          <div>
            <PageTitle>Create New Order</PageTitle>
            <PageSubtitle>Create a new order for a customer</PageSubtitle>
          </div>
        </div>

        <HeaderActions>
          <ActionButton onClick={() => navigate('/orders')}>
            Cancel
          </ActionButton>
          <PrimaryButton onClick={handleSubmit} disabled={saving || orderItems.length === 0}>
            <Save size={16} />
            {saving ? 'Creating Order...' : 'Create Order'}
          </PrimaryButton>
        </HeaderActions>
      </PageHeader>

      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}

      <form onSubmit={handleSubmit}>
        <FormGrid>
          {/* Left Column - Order Details */}
          <div>
            {/* Customer Information */}
            <FormSection>
              <SectionTitle>Customer Information</SectionTitle>
              <FormGroup>
                <Label>Customer *</Label>
                <Select
                  value={formData.customer}
                  onChange={(e) => setFormData(prev => ({ ...prev, customer: e.target.value }))}
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.attributes?.first_name} {customer.attributes?.last_name} - {customer.attributes?.email}
                    </option>
                  ))}
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>Payment Status</Label>
                <Select
                  value={formData.payment_status}
                  onChange={(e) => setFormData(prev => ({ ...prev, payment_status: e.target.value as any }))}
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </Select>
              </FormGroup>
            </FormSection>

            {/* Shipping Address */}
            <FormSection>
              <SectionTitle>Shipping Address</SectionTitle>
              <FormRow>
                <FormGroup>
                  <Label>First Name</Label>
                  <Input
                    value={formData.shipping_address.firstName}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      shipping_address: { ...prev.shipping_address, firstName: e.target.value }
                    }))}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Last Name</Label>
                  <Input
                    value={formData.shipping_address.lastName}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      shipping_address: { ...prev.shipping_address, lastName: e.target.value }
                    }))}
                  />
                </FormGroup>
              </FormRow>

              <FormGroup>
                <Label>Street Address</Label>
                <Input
                  value={formData.shipping_address.street}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    shipping_address: { ...prev.shipping_address, street: e.target.value }
                  }))}
                />
              </FormGroup>

              <FormRow>
                <FormGroup>
                  <Label>City</Label>
                  <Input
                    value={formData.shipping_address.city}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      shipping_address: { ...prev.shipping_address, city: e.target.value }
                    }))}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>State</Label>
                  <Input
                    value={formData.shipping_address.state}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      shipping_address: { ...prev.shipping_address, state: e.target.value }
                    }))}
                  />
                </FormGroup>
              </FormRow>

              <FormRow>
                <FormGroup>
                  <Label>ZIP Code</Label>
                  <Input
                    value={formData.shipping_address.zipCode}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      shipping_address: { ...prev.shipping_address, zipCode: e.target.value }
                    }))}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Country</Label>
                  <Input
                    value={formData.shipping_address.country}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      shipping_address: { ...prev.shipping_address, country: e.target.value }
                    }))}
                  />
                </FormGroup>
              </FormRow>

              <FormGroup>
                <Label>Phone</Label>
                <Input
                  value={formData.shipping_address.phone}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    shipping_address: { ...prev.shipping_address, phone: e.target.value }
                  }))}
                />
              </FormGroup>
            </FormSection>
          </div>

          {/* Right Column - Order Items */}
          <div>
            {/* Order Items */}
            <FormSection>
              <SectionTitle>Order Items</SectionTitle>

              <AddItemButton type="button" onClick={addOrderItem}>
                <Plus size={16} />
                Add Item
              </AddItemButton>

              <OrderItemsTable>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orderItems.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <Select
                          value={item.product_variant || ''}
                          onChange={(e) => updateOrderItem(index, 'product_variant', e.target.value)}
                        >
                          <option value="">Select product variant</option>
                          {variants.map((variant) => (
                            <option key={variant.id} value={variant.id}>
                              {variant.attributes?.product?.data?.attributes?.name || 'Unknown Product'} -
                              {variant.attributes?.size || 'N/A'} / {variant.attributes?.color || 'N/A'}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unit_price}
                          onChange={(e) => updateOrderItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                        />
                      </td>
                      <td>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 1)}
                        />
                      </td>
                      <td>ETB {item.total_price.toFixed(2)}</td>
                      <td>
                        <RemoveButton
                          type="button"
                          onClick={() => removeOrderItem(index)}
                          title="Remove item"
                        >
                          <Trash2 size={16} />
                        </RemoveButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </OrderItemsTable>

              <TotalsSection>
                <TotalsTable>
                  <tbody>
                    <tr>
                      <td>Subtotal:</td>
                      <td>ETB {totals.subtotal.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td>Shipping:</td>
                      <td>ETB {totals.shipping.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td>Tax:</td>
                      <td>ETB {totals.tax.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td>Total:</td>
                      <td>ETB {totals.total.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </TotalsTable>
              </TotalsSection>
            </FormSection>

            {/* Order Notes */}
            <FormSection>
              <SectionTitle>Order Notes</SectionTitle>
              <FormGroup>
                <Label>Customer Notes</Label>
                <TextArea
                  value={formData.customer_notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, customer_notes: e.target.value }))}
                  placeholder="Any special instructions from the customer..."
                />
              </FormGroup>
              <FormGroup>
                <Label>Internal Notes</Label>
                <TextArea
                  value={formData.internal_notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, internal_notes: e.target.value }))}
                  placeholder="Internal notes for staff..."
                />
              </FormGroup>
            </FormSection>
          </div>
        </FormGrid>
      </form>
    </FormContainer>
  );
};

export default OrderForm;