import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Model';
import { Plus, Search, Filter, Download, Eye, Edit } from 'lucide-react';
import { usePaginatedApi } from '../../hooks/useApi';
import { orderApi } from '../../api/order';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Link } from 'react-router-dom';

export const OrdersList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDateRange, setSelectedDateRange] = useState('');
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const {
    data: orders,
    loading,
    error,
    page,
    setPage,
    pageSize,
    setPageSize,
    total,
    reload
  } = usePaginatedApi(
    (page, pageSize) => orderApi.getOrders({
      'pagination[page]': page,
      'pagination[pageSize]': pageSize,
      'filters[$or][0][order_number][$containsi]': searchTerm || undefined,
      'filters[$or][1][customer][email][$containsi]': searchTerm || undefined,
      'filters[payment_status][$eq]': selectedStatus || undefined,
      'sort': 'createdAt:desc',
      populate: 'customer,order_items'
    })
  );

  const columns = [
    {
      key: 'order_number',
      label: 'Order #',
      render: (value: any, row: any) => (
        <Link 
          to={`/orders/${row.id}`}
          className="font-medium text-primary-600 hover:text-primary-700"
        >
          #{row.attributes.order_number}
        </Link>
      )
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (value: any, row: any) => (
        <div>
          <div className="font-medium text-slate-800">
            {row.attributes.customer?.data?.attributes.first_name} {row.attributes.customer?.data?.attributes.last_name}
          </div>
          <div className="text-sm text-slate-500">
            {row.attributes.customer?.data?.attributes.email || 'Guest'}
          </div>
        </div>
      )
    },
    {
      key: 'date',
      label: 'Date',
      render: (value: any, row: any) => formatDate(row.attributes.createdAt)
    },
    {
      key: 'items',
      label: 'Items',
      render: (value: any, row: any) => (
        <div className="text-slate-700">
          {row.attributes.order_items?.data?.length || 0} items
        </div>
      )
    },
    {
      key: 'total_amount',
      label: 'Total',
      sortable: true,
      render: (value: any, row: any) => formatCurrency(row.attributes.total_amount)
    },
    {
      key: 'payment_status',
      label: 'Status',
      render: (value: any, row: any) => {
        const statusConfig = {
          paid: { color: 'bg-green-100 text-green-800', label: 'Paid' },
          pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
          failed: { color: 'bg-red-100 text-red-800', label: 'Failed' },
          refunded: { color: 'bg-blue-100 text-blue-800', label: 'Refunded' }
        };

        const config = statusConfig[row.attributes.payment_status] || statusConfig.pending;

        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value: any, row: any) => (
        <div className="flex space-x-2">
          <Link 
            to={`/orders/${row.id}`}
            className="text-slate-600 hover:text-slate-700"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button className="text-primary-600 hover:text-primary-700">
            <Edit className="h-4 w-4" />
          </button>
        </div>
      )
    }
  ];

  const handleRowSelect = (id: number) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedRows(new Set(orders.map((o: any) => o.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    reload();
  };

  const statusCounts = {
    paid: orders.filter((o: any) => o.attributes.payment_status === 'paid').length,
    pending: orders.filter((o: any) => o.attributes.payment_status === 'pending').length,
    failed: orders.filter((o: any) => o.attributes.payment_status === 'failed').length,
    refunded: orders.filter((o: any) => o.attributes.payment_status === 'refunded').length
  };

  const totalRevenue = orders.reduce((sum: number, order: any) => {
    return sum + (order.attributes.payment_status === 'paid' ? order.attributes.total_amount : 0);
  }, 0);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
            <p className="text-slate-600">Manage and track customer orders</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" />
              <span>Create Order</span>
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-slate-800">{total}</div>
            <div className="text-sm text-slate-600">Total Orders</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-green-600">{statusCounts.paid}</div>
            <div className="text-sm text-slate-600">Paid</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-yellow-600">{statusCounts.pending}</div>
            <div className="text-sm text-slate-600">Pending</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-red-600">{statusCounts.failed}</div>
            <div className="text-sm text-slate-600">Failed</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-slate-800">{formatCurrency(totalRevenue)}</div>
            <div className="text-sm text-slate-600">Revenue</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by order number or customer email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Status</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              <select
                value={selectedDateRange}
                onChange={(e) => setSelectedDateRange(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Dates</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>

              <button
                type="submit"
                className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                <Filter className="h-4 w-4" />
                <span>Apply Filters</span>
              </button>
            </div>

            {(searchTerm || selectedStatus || selectedDateRange) && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-slate-600">Active filters:</span>
                {searchTerm && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-primary-100 text-primary-800">
                    Search: "{searchTerm}"
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="ml-1 hover:text-primary-900"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedStatus && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                    Status: {selectedStatus}
                    <button 
                      onClick={() => setSelectedStatus('')}
                      className="ml-1 hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedDateRange && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                    Date: {selectedDateRange}
                    <button 
                      onClick={() => setSelectedDateRange('')}
                      className="ml-1 hover:text-green-900"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedStatus('');
                    setSelectedDateRange('');
                  }}
                  className="text-sm text-slate-600 hover:text-slate-700"
                >
                  Clear all
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedRows.size === orders.length && orders.length > 0}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-slate-600">Select All</span>
              </div>
              
              {selectedRows.size > 0 && (
                <select className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>Bulk Actions</option>
                  <option>Mark as Paid</option>
                  <option>Export Selected</option>
                  <option>Cancel Orders</option>
                </select>
              )}
            </div>
            <div>
              <p className="text-sm text-slate-600">
                Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} orders
              </p>
            </div>
          </div>

          <Table
            columns={columns}
            data={orders}
            selectedRows={selectedRows}
            onRowSelect={handleRowSelect}
            onSelectAll={handleSelectAll}
            loading={loading}
            emptyMessage="No orders found. Try adjusting your filters or create a new order."
          />
        </div>

        {/* Pagination */}
        {total > 0 && (
          <div className="flex justify-between items-center">
            <p className="text-slate-600">
              Page {page} of {Math.ceil(total / pageSize)}
            </p>
            <div className="flex items-center space-x-4">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
                <option value={100}>100 per page</option>
              </select>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-3 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page * pageSize >= total}
                  className="px-3 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Order Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Order"
          size="xl"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-medium text-slate-800">Customer Information</h3>
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-slate-700">
                    Customer
                  </label>
                  <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="">Select Customer</option>
                    <option value="new">New Customer</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-slate-800">Order Details</h3>
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-slate-700">
                    Shipping Method
                  </label>
                  <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="standard">Standard Shipping</option>
                    <option value="express">Express Shipping</option>
                    <option value="pickup">Store Pickup</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-slate-800">Order Items</h3>
              <div className="border border-slate-200 rounded-lg">
                <div className="p-4 border-b border-slate-200">
                  <button 
                    type="button"
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    + Add Product
                  </button>
                </div>
                <div className="p-4 text-center text-slate-500">
                  No items added yet
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t border-slate-200">
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Implement order creation logic
                  setIsCreateModalOpen(false);
                  reload();
                }}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Create Order
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
};