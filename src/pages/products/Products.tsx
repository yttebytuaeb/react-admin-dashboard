import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  Upload,
  Download,
  Layers,
  AlertTriangle,
  Tag
} from 'lucide-react';
import { productApi, categoryApi } from '../../api';
import type { Product, Category, StrapiResponse } from '../../types';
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
  grid-template-columns: 1fr auto auto;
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

const ProductsTable = styled.div`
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

const ProductImage = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.375rem;
  background: var(--bg-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
`;

const ProductInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const ProductName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
`;

const ProductDescription = styled.div`
  font-size: 0.75rem;
  color: var(--text-tertiary);
  margin-top: 0.125rem;
`;

const Badge = styled.span<{ $variant: 'success' | 'error' | 'warning' | 'primary' }>`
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
      case 'error':
        return 'background: var(--error-100); color: var(--error-700);';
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

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400px;
  
  &::after {
    content: '';
    width: 3rem;
    height: 3rem;
    border: 2px solid var(--primary-600);
    border-top: 2px solid transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
`;

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | number | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, selectedCategory, statusFilter]);

  const fetchProducts = async () => {
    try {
      const params: any = {
        pagination: { pageSize: 50 },
        populate: ['category', 'images', 'product_variants']
      };

      // Search filter
      if (searchTerm) {
        params['filters[$or][0][name][$containsi]'] = searchTerm;
        params['filters[$or][1][sku][$containsi]'] = searchTerm;
      }

      // Category filter
      if (selectedCategory !== 'all') {
        params['filters[category][id][$eq]'] = selectedCategory;
      }

      // Status filter
      if (statusFilter !== 'all') {
        params['filters[is_active][$eq]'] = statusFilter === 'active';
      }

      const response: StrapiResponse<Product[]> = await productApi.getProducts(params);
      setProducts(response.data || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response: StrapiResponse<Category[]> = await categoryApi.getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const getStockCount = (product: Product) => {
    const variants = product?.attributes?.product_variants?.data || [];
    return variants.reduce(
      (sum, variant) => sum + (variant?.attributes?.stock_quantity || 0),
      0
    );
  };

  const getLowStockCount = () => {
    return products.filter(product => {
      const stock = getStockCount(product);
      return stock > 0 && stock <= (product.attributes.low_stock_threshold || 10);
    }).length;
  };

  const totalVariants = products.filter(Boolean).reduce(
    (sum, product) => sum + (product?.attributes?.product_variants?.data?.length || 0),
    0
  );

  const getStockBadgeVariant = (product: Product) => {
    const stock = getStockCount(product);
    if (stock === 0) return 'error';
    if (stock <= (product.attributes.low_stock_threshold || 10)) return 'warning';
    return 'success';
  };

  const getStockBadgeText = (product: Product) => {
    const stock = getStockCount(product);
    if (stock === 0) return 'Out of Stock';
    if (stock <= (product.attributes.low_stock_threshold || 10)) return 'Low Stock';
    return 'In Stock';
  };

  const handleDeleteClick = (productId: string | number) => {
    setProductToDelete(productId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    try {
      await productApi.deleteProduct(productToDelete);
      setProducts(products.filter(p => (p.documentId || p.id) !== productToDelete));
      setProductToDelete(null);
      setIsDeleteDialogOpen(false); // Close dialog after successful deletion
    } catch (error: any) {
      console.error('Failed to delete product:', error);
      alert(error.message || 'Failed to delete product. Please check your permissions.');
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader>
          <div>
            <PageTitle>Products</PageTitle>
            <PageSubtitle>Manage your product catalog</PageSubtitle>
          </div>
        </PageHeader>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div>
          <PageTitle>Products</PageTitle>
          <PageSubtitle>Manage your product catalog</PageSubtitle>
        </div>
        <HeaderActions>
          <ActionButton>
            <Upload size={16} />
            Import
          </ActionButton>
          <ActionButton>
            <Download size={16} />
            Export
          </ActionButton>
          <PrimaryButton as={Link} to="/products/new">
            <Plus size={16} />
            Add Product
          </PrimaryButton>
        </HeaderActions>
      </PageHeader>

      {/* Summary Cards */}
      <SummaryCards>
        <SummaryCard>
          <SummaryIcon>
            <Package size={20} />
          </SummaryIcon>
          <SummaryValue>{products.length}</SummaryValue>
          <SummaryLabel>Total Products</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Layers size={20} />
          </SummaryIcon>
          <SummaryValue>{totalVariants}</SummaryValue>
          <SummaryLabel>Total Variants</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <AlertTriangle size={20} />
          </SummaryIcon>
          <SummaryValue>{getLowStockCount()}</SummaryValue>
          <SummaryLabel>Low Stock</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Tag size={20} />
          </SummaryIcon>
          <SummaryValue>{categories.length}</SummaryValue>
          <SummaryLabel>Categories</SummaryLabel>
        </SummaryCard>
      </SummaryCards>

      {/* Filters */}
      <FiltersSection>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon />
            <SearchInput
              type="text"
              placeholder="Search products by name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Category
            </label>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.filter(Boolean).map((category) => (
                <option key={category.id} value={category.id}>
                  {category?.attributes?.name || 'Unnamed'}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Status
            </label>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </FiltersGrid>
      </FiltersSection>

      {/* Products Table */}
      <ProductsTable>
        <Table>
          <TableHeader>
            <tr>
              <TableHeaderCell>Product</TableHeaderCell>
              <TableHeaderCell>SKU</TableHeaderCell>
              <TableHeaderCell>Category</TableHeaderCell>
              <TableHeaderCell>Variants</TableHeaderCell>
              <TableHeaderCell>Price</TableHeaderCell>
              <TableHeaderCell>Total Stock</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell style={{ textAlign: 'right' }}>Actions</TableHeaderCell>
            </tr>
          </TableHeader>
          <tbody>
            {products.filter(Boolean).map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <ProductInfo>
                    <ProductImage>
                      {product?.attributes?.images?.data?.[0] ? (
                        <img
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '0.375rem' }}
                          src={`http://localhost:1337${product?.attributes?.images?.data?.[0]?.attributes?.url}`}
                          alt={product?.attributes?.name || 'Product'}
                        />
                      ) : (
                        <Package size={16} />
                      )}
                    </ProductImage>
                    <div>
                      <ProductName>{product?.attributes?.name || 'Unnamed Product'}</ProductName>
                      <ProductDescription>
                        {product?.attributes?.description &&
                          product?.attributes?.description.length > 60
                          ? `${product?.attributes?.description.substring(0, 60)}...`
                          : product?.attributes?.description || ''
                        }
                      </ProductDescription>
                    </div>
                  </ProductInfo>
                </TableCell>
                <TableCell>
                  {product?.attributes?.sku || ''}
                </TableCell>
                <TableCell>
                  {product?.attributes?.category?.data?.attributes?.name || 'Uncategorized'}
                </TableCell>
                <TableCell>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Layers size={14} color="var(--text-tertiary)" />
                    <span>{product?.attributes?.product_variants?.data?.length || 0}</span>
                  </div>
                </TableCell>
                <TableCell>
                  ETB {product?.attributes?.base_price ?? 0}
                </TableCell>
                <TableCell>
                  <Badge $variant={getStockBadgeVariant(product)}>
                    {getStockBadgeText(product)} ({getStockCount(product)})
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge $variant={product?.attributes?.is_active ? 'success' : 'error'}>
                    {product?.attributes?.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <ActionButtons>
                    <IconButton as={Link} to={`/products/edit/${product.documentId || product.id}`} title="Edit product">
                      <Edit size={16} />
                    </IconButton>
                    <IconButton as={Link} to={`/products/edit/${product.documentId || product.id}`} title="Manage Variants">
                      <Layers size={16} />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDeleteClick(product.documentId || product.id)}
                      title="Delete product"
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </ActionButtons>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>

        {products.length === 0 && (
          <EmptyState>
            <Package />
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No products found</h3>
            <p>No products match your current filters.</p>
            <div style={{ marginTop: '1.5rem' }}>
              <PrimaryButton as={Link} to="/products/new">
                <Plus size={16} />
                Add Your First Product
              </PrimaryButton>
            </div>
          </EmptyState>
        )}
      </ProductsTable>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default Products;