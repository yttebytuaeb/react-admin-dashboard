import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Model';
import { Plus, Search, Filter, Download, Upload } from 'lucide-react';
import { usePaginatedApi } from '../../hooks/useApi';
import { productApi } from '../../api/product';
import { formatCurrency } from '../../utils/formatters';
import { ProductForm } from '../../components/forms/ProductForm';

export const ProductCatalog: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const {
    data: products,
    loading,
    error,
    page,
    setPage,
    pageSize,
    setPageSize,
    total,
    reload
  } = usePaginatedApi(
    (page, pageSize) => productApi.getProducts({
      'pagination[page]': page,
      'pagination[pageSize]': pageSize,
      'filters[name][$containsi]': searchTerm || undefined,
      'filters[category][id][$eq]': selectedCategory || undefined,
      'filters[is_active][$eq]': selectedStatus === 'active' ? true : selectedStatus === 'inactive' ? false : undefined
    })
  );

  const columns = [
    {
      key: 'image',
      label: 'Image',
      render: (value: any, row: any) => (
        <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center">
          {row.attributes.images?.data?.[0] ? (
            <img 
              src={row.attributes.images.data[0].attributes.url} 
              alt={row.attributes.name}
              className="w-10 h-10 object-cover rounded"
            />
          ) : (
            <span className="text-slate-400 text-xs">No image</span>
          )}
        </div>
      )
    },
    {
      key: 'name',
      label: 'Product Name',
      sortable: true,
      render: (value: any, row: any) => (
        <div>
          <div className="font-medium text-slate-800">{row.attributes.name}</div>
          <div className="text-sm text-slate-500">{row.attributes.sku}</div>
        </div>
      )
    },
    {
      key: 'category',
      label: 'Category',
      render: (value: any, row: any) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {row.attributes.category?.data?.attributes.name || 'Uncategorized'}
        </span>
      )
    },
    {
      key: 'price',
      label: 'Price',
      sortable: true,
      render: (value: any, row: any) => formatCurrency(row.attributes.base_price)
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (value: any, row: any) => {
        const totalStock = row.attributes.product_variants?.data?.reduce(
          (sum: number, variant: any) => sum + variant.attributes.stock_quantity, 0
        ) || 0;
        
        return (
          <div className="flex items-center space-x-2">
            <span className={totalStock === 0 ? 'text-red-600 font-medium' : 'text-slate-700'}>
              {totalStock}
            </span>
            {totalStock === 0 && (
              <span className="text-xs text-red-500">Out of stock</span>
            )}
          </div>
        );
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: any, row: any) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          row.attributes.is_active 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {row.attributes.is_active ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value: any, row: any) => (
        <div className="flex space-x-2">
          <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            Edit
          </button>
          <button className="text-slate-600 hover:text-slate-700 text-sm font-medium">
            View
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
      setSelectedRows(new Set(products.map((p: any) => p.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    reload();
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Products</h1>
            <p className="text-slate-600">Manage your product catalog and inventory</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">
              <Upload className="h-4 w-4" />
              <span>Import</span>
            </button>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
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
                    placeholder="Search products by name or SKU..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Categories</option>
                <option value="1">T-Shirts</option>
                <option value="2">Dresses</option>
                <option value="3">Jackets</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <button
                type="submit"
                className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                <Filter className="h-4 w-4" />
                <span>Apply Filters</span>
              </button>
            </div>

            {(searchTerm || selectedCategory || selectedStatus) && (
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
                {selectedCategory && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                    Category: {selectedCategory}
                    <button 
                      onClick={() => setSelectedCategory('')}
                      className="ml-1 hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedStatus && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                    Status: {selectedStatus}
                    <button 
                      onClick={() => setSelectedStatus('')}
                      className="ml-1 hover:text-green-900"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('');
                    setSelectedStatus('');
                  }}
                  className="text-sm text-slate-600 hover:text-slate-700"
                >
                  Clear all
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Summary */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-slate-600">
              Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} products
            </p>
          </div>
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
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <Table
            columns={columns}
            data={products}
            selectedRows={selectedRows}
            onRowSelect={handleRowSelect}
            onSelectAll={handleSelectAll}
            loading={loading}
            emptyMessage="No products found. Try adjusting your filters or add a new product."
          />
        </div>

        {/* Pagination */}
        {total > 0 && (
          <div className="flex justify-between items-center">
            <p className="text-slate-600">
              Page {page} of {Math.ceil(total / pageSize)}
            </p>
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
        )}

        {/* Create Product Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Add New Product"
          size="lg"
        >
          <ProductForm
            onSuccess={() => {
              setIsCreateModalOpen(false);
              reload();
            }}
            onCancel={() => setIsCreateModalOpen(false)}
          />
        </Modal>
      </div>
    </Layout>
  );
};