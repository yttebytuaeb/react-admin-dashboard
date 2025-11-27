import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Plus, Edit, Trash2, Tag, X } from 'lucide-react';
import { categoryApi } from '../api';
import type { Category, StrapiResponse } from '../types';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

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
  &:hover { background: var(--bg-tertiary); }
  svg { margin-right: 0.5rem; width: 1rem; height: 1rem; }
`;

const PrimaryButton = styled(ActionButton)`
  background: var(--primary-600);
  color: white;
  border-color: var(--primary-600);
  &:hover { background: var(--primary-700); }
`;

const CategoriesTable = styled.div`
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
  &:hover { background: var(--bg-tertiary); }
  &:last-child { border-bottom: none; }
`;

const TableCell = styled.td`
  padding: 1rem 1.5rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
`;

const Badge = styled.span<{ $variant: 'success' | 'error' }>`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  ${props => props.$variant === 'success'
    ? 'background: var(--success-100); color: var(--success-700);'
    : 'background: var(--error-100); color: var(--error-700);'}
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
  &:hover { background: var(--bg-tertiary); color: var(--text-primary); }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--text-tertiary);
  svg { width: 4rem; height: 4rem; margin: 0 auto 1rem; color: var(--text-tertiary); opacity: 0.5; }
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
  grid-template-columns: 1fr auto;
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
  &:focus { outline: none; border-color: var(--primary-500); box-shadow: 0 0 0 2px var(--primary-100); }
`;

const Select = styled.select`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  min-width: 150px;
  &:focus { outline: none; border-color: var(--primary-500); }
`;

// Styled Modal Components matching ConfirmDialog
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
  max-width: 500px;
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

export const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', is_active: true });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response: StrapiResponse<Category[]> = await categoryApi.getCategories({ populate: '*' });
      setCategories(response.data || []);
    } catch (error) {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.attributes.name,
        description: category.attributes.description || '',
        is_active: category.attributes.is_active
      });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', description: '', is_active: true });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormData({ name: '', description: '', is_active: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        // Use documentId if available, otherwise fallback to id
        const idToUpdate = editingCategory.documentId || editingCategory.id;
        const response = await categoryApi.updateCategory(idToUpdate, formData);
        setCategories(prev => prev.map(c => c.id === editingCategory.id ? response.data : c));
      } else {
        const response = await categoryApi.createCategory(formData);
        setCategories(prev => [...prev, response.data]);
      }
      handleCloseModal();
    } catch (error: any) {
      console.error('Failed to save category:', error);
      alert(error.message || 'Failed to save category');
    }
  };

  const handleDeleteCategory = (category: Category) => {
    setCategoryToDelete(category);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (categoryToDelete) {
      try {
        const idToDelete = categoryToDelete.documentId || categoryToDelete.id;
        await categoryApi.deleteCategory(idToDelete);
        setCategories(prev => prev.filter(c => c.id !== categoryToDelete.id));
        setIsDeleteModalOpen(false);
        setCategoryToDelete(null);
      } catch (error: any) {
        console.error('Failed to delete category:', error);
        alert(error.message || 'Failed to delete category. Please check your permissions.');
      }
    }
  };

  const filteredCategories = categories.filter(c => {
    const name = c?.attributes?.name?.toLowerCase() || '';
    const matchesSearch = name.includes(searchTerm.toLowerCase());
    const active = !!c?.attributes?.is_active;
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? active : !active);
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <LoadingSpinner />
    );
  }

  return (
    <div>
      <PageHeader>
        <div>
          <PageTitle>Categories</PageTitle>
          <PageSubtitle>Manage product categories</PageSubtitle>
        </div>
        <HeaderActions>
          <PrimaryButton onClick={() => handleOpenModal()}>
            <Plus size={16} />
            Add Category
          </PrimaryButton>
        </HeaderActions>
      </PageHeader>

      <FiltersSection>
        <FiltersGrid>
          <SearchContainer>
            <SearchInput
              type="text"
              placeholder="Search categories by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <div>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </FiltersGrid>
      </FiltersSection>

      <CategoriesTable>
        <Table>
          <TableHeader>
            <tr>
              <TableHeaderCell>Category</TableHeaderCell>
              <TableHeaderCell>Description</TableHeaderCell>
              <TableHeaderCell>Products</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell style={{ textAlign: 'right' }}>Actions</TableHeaderCell>
            </tr>
          </TableHeader>
          <tbody>
            {filteredCategories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.375rem', background: 'var(--primary-100)', color: 'var(--primary-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Tag size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{category?.attributes?.name || 'Unnamed'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{category?.attributes?.description || ''}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {(category?.attributes?.products?.data?.length || 0).toString()}
                </TableCell>
                <TableCell>
                  <Badge $variant={category?.attributes?.is_active ? 'success' : 'error'}>
                    {category?.attributes?.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <ActionButtons>
                    <IconButton title="Edit category" onClick={() => handleOpenModal(category)}>
                      <Edit size={16} />
                    </IconButton>
                    <IconButton title="Delete category" onClick={() => handleDeleteCategory(category)}>
                      <Trash2 size={16} />
                    </IconButton>
                  </ActionButtons>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>

        {filteredCategories.length === 0 && (
          <EmptyState>
            <Tag />
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No categories found</h3>
            <p>No categories match your current filters.</p>
          </EmptyState>
        )}
      </CategoriesTable>

      {/* Styled Modal for Add/Edit Category */}
      {isModalOpen && (
        <ModalOverlay onClick={handleCloseModal}>
          <ModalContainer onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>{editingCategory ? 'Edit Category' : 'Add Category'}</ModalTitle>
              <CloseButton onClick={handleCloseModal}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>
            <form onSubmit={handleSubmit}>
              <ModalBody>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Name</label>
                  <SearchInput
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., Summer Collection"
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Description</label>
                  <textarea
                    style={{
                      width: '100%',
                      padding: '0.5rem 1rem',
                      border: '1px solid var(--border-color)',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      minHeight: '100px',
                      resize: 'vertical'
                    }}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Optional description..."
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      style={{ width: '1rem', height: '1rem' }}
                    />
                    Active (visible in store)
                  </label>
                </div>
              </ModalBody>
              <ModalFooter>
                <ActionButton type="button" onClick={handleCloseModal}>Cancel</ActionButton>
                <PrimaryButton type="submit">{editingCategory ? 'Update Category' : 'Create Category'}</PrimaryButton>
              </ModalFooter>
            </form>
          </ModalContainer>
        </ModalOverlay>
      )}

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        message={`Are you sure you want to delete "${categoryToDelete?.attributes?.name}"? This action cannot be undone.`}
        confirmText="Delete Category"
        variant="danger"
      />
    </div>
  );
};