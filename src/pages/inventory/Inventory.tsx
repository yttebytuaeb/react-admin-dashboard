import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Package, AlertTriangle, Download, Upload, Plus, Search, Filter, Layers } from 'lucide-react';
import { productVariantApi, categoryApi } from '../../api';
import type { ProductVariant, Category, StrapiResponse } from '../../types';
import { StockAdjustmentModal } from '../../components/inventory/StockAdjustmentModal';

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

const InventoryTable = styled.div`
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

const ProductInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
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
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ProductDetails = styled.div``;

const ProductName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
`;

const ProductVariantInfo = styled.div`
  font-size: 0.75rem;
  color: var(--text-tertiary);
  margin-top: 0.125rem;
`;

const StockLevel = styled.div<{ $level: 'high' | 'medium' | 'low' | 'out' }>`
  font-weight: 600;

  ${props => {
    switch (props.$level) {
      case 'high':
        return 'color: var(--success-600);';
      case 'medium':
        return 'color: var(--warning-600);';
      case 'low':
        return 'color: var(--error-600);';
      case 'out':
        return 'color: var(--error-600);';
      default:
        return 'color: var(--text-primary);';
    }
  }}
`;

const Badge = styled.span<{ $variant: 'success' | 'warning' | 'error' }>`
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

export const Inventory: React.FC = () => {
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal State
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [variantsRes, categoriesRes] = await Promise.all([
        productVariantApi.getVariants({ sort: 'stock_quantity:asc' }),
        categoryApi.getCategories()
      ]);

      setVariants(variantsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setError('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  };

  const getStockLevel = (variant: ProductVariant) => {
    const stock = variant.attributes?.stock_quantity || 0;
    const threshold =
      variant.attributes?.product?.data?.attributes?.low_stock_threshold || 10;

    if (stock === 0) return 'out';
    if (stock <= threshold) return 'low';
    if (stock <= threshold * 2) return 'medium';
    return 'high';
  };

  const getStockBadgeVariant = (level: string) => {
    if (level === 'high') return 'success';
    if (level === 'medium') return 'warning';
    return 'error';
  };

  const getStockBadgeLabel = (level: string) => {
    if (level === 'high') return 'In Stock';
    if (level === 'medium') return 'Low Stock';
    if (level === 'low') return 'Very Low';
    return 'Out of Stock';
  };

  const handleAdjustStock = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    setIsAdjustmentModalOpen(true);
  };

  const confirmAdjustment = async (variantId: string | number, quantity: number, reason: string, type: 'add' | 'subtract' | 'set') => {
    try {
      // Find variant by id or documentId
      const variant = variants.find(v => v.id === variantId || v.documentId === variantId);
      if (!variant) return;

      let newQuantity = variant.attributes.stock_quantity;
      if (type === 'add') newQuantity += quantity;
      if (type === 'subtract') newQuantity -= quantity;
      if (type === 'set') newQuantity = quantity;

      if (newQuantity < 0) newQuantity = 0;

      await productVariantApi.updateVariant(variantId, {
        stock_quantity: newQuantity
      });

      // Refresh local state
      setVariants(prev => prev.map(v => {
        if (v.id === variantId || v.documentId === variantId) {
          return {
            ...v,
            attributes: {
              ...v.attributes,
              stock_quantity: newQuantity
            }
          };
        }
        return v;
      }));

    } catch (error) {
      console.error('Failed to update stock:', error);
      alert('Failed to update stock. Please try again.');
    }
  };

  // Filter Logic
  const filteredVariants = variants.filter(variant => {
    const product = variant.attributes?.product?.data;
    const productAttributes = product?.attributes;

    const matchesSearch =
      productAttributes?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (variant.attributes?.sku || '').toLowerCase().includes(searchTerm.toLowerCase());

    const stockLevel = getStockLevel(variant);
    const matchesStock = stockFilter === 'all' ||
      (stockFilter === 'low' && (stockLevel === 'low' || stockLevel === 'medium')) ||
      (stockFilter === 'out' && stockLevel === 'out') ||
      (stockFilter === 'in' && stockLevel === 'high');

    const categoryId = productAttributes?.category?.data?.id;
    const matchesCategory =
      categoryFilter === 'all' ||
      (categoryId && categoryId.toString() === categoryFilter);

    return matchesSearch && matchesStock && matchesCategory;
  });

  // Summary Calculations
  const totalSKUs = variants.length;
  const lowStockCount = variants.filter(v => {
    const level = getStockLevel(v);
    return level === 'low' || level === 'medium';
  }).length;
  const outOfStockCount = variants.filter(v => getStockLevel(v) === 'out').length;
  const totalStockItems = variants.reduce((sum, v) => sum + v.attributes.stock_quantity, 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div>
          <PageTitle>Inventory</PageTitle>
          <PageSubtitle>Manage your product inventory and stock levels</PageSubtitle>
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
        </HeaderActions>
      </PageHeader>

      {/* Summary Cards */}
      <SummaryCards>
        <SummaryCard>
          <SummaryIcon>
            <Layers size={20} />
          </SummaryIcon>
          <SummaryValue>{totalSKUs}</SummaryValue>
          <SummaryLabel>Total SKUs</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <Package size={20} />
          </SummaryIcon>
          <SummaryValue>{totalStockItems}</SummaryValue>
          <SummaryLabel>Total Items in Stock</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon>
            <AlertTriangle size={20} />
          </SummaryIcon>
          <SummaryValue>{lowStockCount}</SummaryValue>
          <SummaryLabel>Low Stock Alerts</SummaryLabel>
        </SummaryCard>
        <SummaryCard>
          <SummaryIcon style={{ background: 'var(--error-100)', color: 'var(--error-600)' }}>
            <AlertTriangle size={20} />
          </SummaryIcon>
          <SummaryValue style={{ color: 'var(--error-600)' }}>{outOfStockCount}</SummaryValue>
          <SummaryLabel>Out of Stock</SummaryLabel>
        </SummaryCard>
      </SummaryCards>

      {/* Filters */}
      <FiltersSection>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon />
            <SearchInput
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Category
            </label>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.attributes.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
              Stock Status
            </label>
            <Select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="in">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </Select>
          </div>
        </FiltersGrid>
      </FiltersSection>

      {/* Inventory Table */}
      <InventoryTable>
        <Table>
          <TableHeader>
            <tr>
              <TableHeaderCell>Product</TableHeaderCell>
              <TableHeaderCell>SKU</TableHeaderCell>
              <TableHeaderCell>Variant</TableHeaderCell>
              <TableHeaderCell>Stock Level</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell style={{ textAlign: 'right' }}>Actions</TableHeaderCell>
            </tr>
          </TableHeader>
          <tbody>
            {filteredVariants.map((variant) => {
              const product = variant.attributes?.product?.data;
              const productAttributes = product?.attributes;
              const stockLevel = getStockLevel(variant);

              return (
                <TableRow key={variant.id}>
                  <TableCell>
                    <ProductInfo>
                      <ProductImage>
                        {productAttributes?.images?.data?.[0] ? (
                          <img
                            src={`http://localhost:1337${productAttributes.images.data[0].attributes.url}`}
                            alt={productAttributes.name}
                          />
                        ) : (
                          <Package size={16} />
                        )}
                      </ProductImage>

                      <ProductDetails>
                        <ProductName>
                          {productAttributes?.name || 'Unnamed Product'}
                        </ProductName>
                        <ProductVariantInfo>
                          {productAttributes?.category?.data?.attributes?.name || 'Uncategorized'}
                        </ProductVariantInfo>
                      </ProductDetails>
                    </ProductInfo>
                  </TableCell>

                  <TableCell>{variant.attributes?.sku || productAttributes?.sku || 'N/A'}</TableCell>

                  <TableCell>
                    <div style={{ fontWeight: 500 }}>
                      {variant.attributes.size} / {variant.attributes.color}
                    </div>
                  </TableCell>

                  <TableCell>
                    <StockLevel $level={stockLevel}>
                      {variant.attributes?.stock_quantity || 0}
                    </StockLevel>
                  </TableCell>

                  <TableCell>
                    <Badge $variant={getStockBadgeVariant(stockLevel)}>
                      {getStockBadgeLabel(stockLevel)}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <ActionButtons>
                      <IconButton
                        onClick={() => handleAdjustStock(variant)}
                        title="Adjust stock"
                      >
                        <Plus size={16} />
                      </IconButton>
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>

        {filteredVariants.length === 0 && (
          <EmptyState>
            <Package />
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No inventory items found</h3>
            <p>No items match your current filters.</p>
          </EmptyState>
        )}
      </InventoryTable>

      <StockAdjustmentModal
        isOpen={isAdjustmentModalOpen}
        onClose={() => setIsAdjustmentModalOpen(false)}
        onConfirm={confirmAdjustment}
        variant={selectedVariant}
      />
    </div>
  );
};
