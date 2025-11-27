import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { useParams, Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { customerApi } from '../../api/customer';
import { orderApi } from '../../api/order';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, DollarSign, Edit } from 'lucide-react';
import { Modal } from '../../components/ui/Model';

export const CustomerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>(); // id is likely documentId now
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'addresses'>('overview');

  const { data: customer, loading: customerLoading, error: customerError, reload: reloadCustomer } = useApi(() =>
    customerApi.getCustomerById(id!)
  );

  const { data: orders, loading: ordersLoading } = useApi(async () => {
    if (!customer?.data?.id) return { data: [] };
    return orderApi.getOrdersByCustomer(customer.data.id);
  }, [customer?.data?.id]);

  if (customerLoading) {
    return (
      <Layout>
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 rounded"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-24 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (customerError || !customer?.data) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="text-red-500 text-lg mb-2">Customer not found</div>
          <Link to="/customers" className="text-primary-600 hover:text-primary-700">
            ← Back to Customers
          </Link>
        </div>
      </Layout>
    );
  }

  const customerData = customer.data;
  const addresses = customerData.attributes.addresses || [];
  const customerOrders = orders?.data || [];

  const getCustomerSegment = (totalSpent: number, orderCount: number) => {
    if (totalSpent > 2000 || orderCount > 25) return { label: 'VIP', color: 'bg-purple-100 text-purple-800' };
    if (totalSpent > 500 || orderCount > 10) return { label: 'Regular', color: 'bg-blue-100 text-blue-800' };
    return { label: 'New', color: 'bg-green-100 text-green-800' };
  };

  const segment = getCustomerSegment(
    customerData.attributes.total_spent || 0,
    customerData.attributes.total_orders || 0
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-4">
            <Link
              to="/customers"
              className="text-slate-600 hover:text-slate-700"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-slate-800">
                  {customerData.attributes.first_name} {customerData.attributes.last_name}
                </h1>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${segment.color}`}>
                  {segment.label}
                </span>
              </div>
              <p className="text-slate-600">
                Customer since {formatDate(customerData.attributes.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Edit className="h-4 w-4" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="border-b border-slate-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'orders', label: `Orders (${customerOrders.length})` },
                    { id: 'addresses', label: `Addresses (${addresses.length})` }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {/* Customer Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-slate-800">
                          {customerData.attributes.total_orders || 0}
                        </div>
                        <div className="text-sm text-slate-600">Total Orders</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-slate-800">
                          {formatCurrency(customerData.attributes.total_spent || 0)}
                        </div>
                        <div className="text-sm text-slate-600">Total Spent</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-slate-800">
                          {(customerData.attributes.total_orders || 0) > 0
                            ? formatCurrency((customerData.attributes.total_spent || 0) / customerData.attributes.total_orders)
                            : 'ETB 0'
                          }
                        </div>
                        <div className="text-sm text-slate-600">Avg. Order</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-slate-800">
                          {formatDate(customerData.attributes.last_order_date || customerData.attributes.createdAt)}
                        </div>
                        <div className="text-sm text-slate-600">Last Order</div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800 mb-4">Contact Information</h3>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <Mail className="h-4 w-4 text-slate-400" />
                          <span className="text-slate-700">{customerData.attributes.email}</span>
                        </div>
                        {customerData.attributes.phone && (
                          <div className="flex items-center space-x-3">
                            <Phone className="h-4 w-4 text-slate-400" />
                            <span className="text-slate-700">{customerData.attributes.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Activity</h3>
                      <div className="space-y-3">
                        {customerOrders.slice(0, 5).map((order: any) => (
                          <div key={order.documentId} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <ShoppingBag className="h-4 w-4 text-slate-400" />
                              <div>
                                <div className="font-medium text-slate-800">
                                  Order #{order.attributes.order_number}
                                </div>
                                <div className="text-sm text-slate-600">
                                  {formatDate(order.attributes.createdAt)}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-slate-800">
                                {formatCurrency(order.attributes.total_amount)}
                              </div>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${order.attributes.payment_status === 'paid'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                {order.attributes.payment_status}
                              </span>
                            </div>
                          </div>
                        ))}
                        {customerOrders.length === 0 && (
                          <p className="text-slate-500 text-center py-4">No orders yet</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div className="space-y-4">
                    {customerOrders.map((order: any) => (
                      <div key={order.documentId} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                        <div>
                          <Link
                            to={`/orders/${order.documentId}`}
                            className="font-medium text-primary-600 hover:text-primary-700"
                          >
                            #{order.attributes.order_number}
                          </Link>
                          <div className="text-sm text-slate-600">
                            {formatDate(order.attributes.createdAt)} • {order.attributes.order_items?.data?.length || 0} items
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-slate-800">
                            {formatCurrency(order.attributes.total_amount)}
                          </div>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${order.attributes.payment_status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                            }`}>
                            {order.attributes.payment_status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {customerOrders.length === 0 && (
                      <div className="text-center py-8">
                        <ShoppingBag className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                        <p className="text-slate-500">No orders found</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'addresses' && (
                  <div className="space-y-4">
                    {addresses.map((address: any, index: number) => (
                      <div key={index} className="p-4 border border-slate-200 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4 text-slate-400" />
                              <span className="font-medium text-slate-800">
                                {address.isDefault ? 'Primary Address' : 'Address'}
                              </span>
                            </div>
                            <div className="text-sm text-slate-600 space-y-1">
                              <div>{address.street}</div>
                              <div>{address.city}, {address.state} {address.zipCode}</div>
                              <div>{address.country}</div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            {!address.isDefault && (
                              <button className="text-primary-600 hover:text-primary-700 text-sm">
                                Set Primary
                              </button>
                            )}
                            <button className="text-slate-600 hover:text-slate-700 text-sm">
                              Edit
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {addresses.length === 0 && (
                      <div className="text-center py-8">
                        <MapPin className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                        <p className="text-slate-500">No addresses saved</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Customer Summary */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Customer Summary</h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Lifetime Value</span>
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(customerData.attributes.total_spent || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Order Count</span>
                  <span className="font-semibold text-slate-800">
                    {customerData.attributes.total_orders || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Average Order</span>
                  <span className="font-semibold text-slate-800">
                    {(customerData.attributes.total_orders || 0) > 0
                      ? formatCurrency((customerData.attributes.total_spent || 0) / customerData.attributes.total_orders)
                      : 'ETB 0'
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Last Order</span>
                  <span className="font-semibold text-slate-800">
                    {customerData.attributes.last_order_date
                      ? formatDate(customerData.attributes.last_order_date)
                      : 'Never'
                    }
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link
                  to={`/orders/create?customer=${customerData.id}`}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Create New Order</span>
                </Link>
                <button className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">
                  <Mail className="h-4 w-4" />
                  <span>Send Email</span>
                </button>
                <button className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">
                  <Phone className="h-4 w-4" />
                  <span>Call Customer</span>
                </button>
                <button className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                  <DollarSign className="h-4 w-4" />
                  <span>View Payment History</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Customer Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Customer"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                First Name
              </label>
              <input
                type="text"
                defaultValue={customerData.attributes.first_name}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                Last Name
              </label>
              <input
                type="text"
                defaultValue={customerData.attributes.last_name}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              defaultValue={customerData.attributes.email}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">
              Phone
            </label>
            <input
              type="tel"
              defaultValue={customerData.attributes.phone}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                // Implement update logic
                setIsEditModalOpen(false);
                reloadCustomer();
              }}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
};