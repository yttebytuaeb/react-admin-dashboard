import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Table } from '../../components/ui/Table';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Mail, Phone } from 'lucide-react';
import { usePaginatedApi } from '../../hooks/useApi';
import { customerApi } from '../../api/customer';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const CustomersList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSegment, setSelectedSegment] = useState('');
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

  const {
    data: customers,
    loading,
    error,
    page,
    setPage,
    pageSize,
    setPageSize,
    total,
    reload
  } = usePaginatedApi(
    (page, pageSize) => customerApi.getCustomers({
      'pagination[page]': page,
      'pagination[pageSize]': pageSize,
      'filters[$or][0][first_name][$containsi]': searchTerm || undefined,
      'filters[$or][1][last_name][$containsi]': searchTerm || undefined,
      'filters[$or][2][email][$containsi]': searchTerm || undefined,
      'sort': 'createdAt:desc'
    })
  );

  const columns = [
    {
      key: 'customer',
      label: 'Customer',
      render: (value: any, row: any) => (
        <div>
          <Link 
            to={`/customers/${row.id}`}
            className="font-medium text-primary-600 hover:text-primary-700"
          >
            {row.attributes.first_name} {row.attributes.last_name}
          </Link>
          <div className="text-sm text-slate-500">{row.attributes.email}</div>
          {row.attributes.phone && (
            <div className="text-sm text-slate-500">{row.attributes.phone}</div>
          )}
        </div>
      )
    },
    {
      key: 'orders',
      label: 'Orders',
      render: (value: any, row: any) => (
        <div className="text-center">
          <div className="font-medium text-slate-800">{row.attributes.total_orders}</div>
          <div className="text-sm text-slate-500">orders</div>
        </div>
      )
    },
    {
      key: 'total_spent',
      label: 'Total Spent',
      sortable: true,
      render: (value: any, row: any) => formatCurrency(row.attributes.total_spent)
    },
    {
      key: 'last_order',
      label: 'Last Order',
      render: (value: any, row: any) => (
        <div className="text-sm text-slate-600">
          {row.attributes.last_order_date 
            ? formatDate(row.attributes.last_order_date)
            : 'Never'
          }
        </div>
      )
    },
    {
      key: 'segment',
      label: 'Segment',
      render: (value: any, row: any) => {
        const getSegment = (totalSpent: number, orderCount: number) => {
          if (totalSpent > 2000 || orderCount > 25) 
            return { label: 'VIP', color: 'bg-purple-100 text-purple-800' };
          if (totalSpent > 500 || orderCount > 10) 
            return { label: 'Regular', color: 'bg-blue-100 text-blue-800' };
          return { label: 'New', color: 'bg-green-100 text-green-800' };
        };

        const segment = getSegment(row.attributes.total_spent, row.attributes.total_orders);
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${segment.color}`}>
            {segment.label}
          </span>
        );
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value: any, row: any) => (
        <div className="flex space-x-2">
          <button className="text-slate-600 hover:text-slate-700">
            <Mail className="h-4 w-4" />
          </button>
          {row.attributes.phone && (
            <button className="text-slate-600 hover:text-slate-700">
              <Phone className="h-4 w-4" />
            </button>
          )}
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
      setSelectedRows(new Set(customers.map((c: any) => c.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const segmentCounts = {
    vip: customers.filter((c: any) => c.attributes.total_spent > 2000 || c.attributes.total_orders > 25).length,
    regular: customers.filter((c: any) => 
      (c.attributes.total_spent > 500 && c.attributes.total_spent <= 2000) || 
      (c.attributes.total_orders > 10 && c.attributes.total_orders <= 25)
    ).length,
    new: customers.filter((c: any) => c.attributes.total_spent <= 500 && c.attributes.total_orders <= 10).length
  };

  const totalRevenue = customers.reduce((sum: number, customer: any) => 
    sum + customer.attributes.total_spent, 0
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Customers</h1>
            <p className="text-slate-600">Manage your customer relationships</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">
              Export
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
              <Plus className="h-4 w-4" />
              <span>Add Customer</span>
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-slate-800">{total}</div>
            <div className="text-sm text-slate-600">Total Customers</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-purple-600">{segmentCounts.vip}</div>
            <div className="text-sm text-slate-600">VIP Customers</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-blue-600">{segmentCounts.regular}</div>
            <div className="text-sm text-slate-600">Regular</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-green-600">{segmentCounts.new}</div>
            <div className="text-sm text-slate-600">New</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="text-2xl font-bold text-slate-800">{formatCurrency(totalRevenue)}</div>
            <div className="text-sm text-slate-600">Total Revenue</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && reload()}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Segments</option>
              <option value="vip">VIP</option>
              <option value="regular">Regular</option>
              <option value="new">New</option>
            </select>

            <button
              onClick={reload}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Filter className="h-4 w-4" />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>

        {/* Customers Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedRows.size === customers.length && customers.length > 0}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-slate-600">Select All</span>
              </div>
              
              {selectedRows.size > 0 && (
                <select className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>Bulk Actions</option>
                  <option>Export Selected</option>
                  <option>Send Email</option>
                  <option>Assign Segment</option>
                </select>
              )}
            </div>
            <div>
              <p className="text-sm text-slate-600">
                Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} customers
              </p>
            </div>
          </div>

          <Table
            columns={columns}
            data={customers}
            selectedRows={selectedRows}
            onRowSelect={handleRowSelect}
            onSelectAll={handleSelectAll}
            loading={loading}
            emptyMessage="No customers found. Try adjusting your filters."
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
      </div>
    </Layout>
  );
};