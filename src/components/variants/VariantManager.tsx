import React, { useState } from 'react';
import styled from 'styled-components';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { VariantFormModal, VariantFormData } from './VariantFormModal';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--primary-600);
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--primary-700);
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`;

const VariantList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const VariantCard = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  transition: all 0.2s;

  &:hover {
    border-color: var(--primary-300);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
`;

const VariantInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
`;

const VariantMain = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const VariantLabel = styled.span`
  font-weight: 600;
  color: var(--text-primary);
  font-size: 0.875rem;
`;

const VariantDetail = styled.span`
  font-size: 0.75rem;
  color: var(--text-tertiary);
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  background: var(--primary-100);
  color: var(--primary-700);
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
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

  &.delete:hover {
    background: var(--error-100);
    color: var(--error-600);
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem 1rem;
  color: var(--text-tertiary);
  background: var(--bg-secondary);
  border: 1px dashed var(--border-color);
  border-radius: 0.375rem;

  p {
    margin: 0.5rem 0 0 0;
    font-size: 0.875rem;
  }
`;

export interface Variant extends VariantFormData {
    id?: number;
    tempId?: string;
}

interface VariantManagerProps {
    variants: Variant[];
    onChange: (variants: Variant[]) => void;
    productSku?: string;
}

export const VariantManager: React.FC<VariantManagerProps> = ({
    variants,
    onChange,
    productSku
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVariant, setEditingVariant] = useState<Variant | null>(null);

    const handleAddVariant = (variantData: VariantFormData) => {
        const newVariant: Variant = {
            ...variantData,
            tempId: `temp-${Date.now()}`
        };
        onChange([...variants, newVariant]);
    };

    const handleEditVariant = (variantData: VariantFormData) => {
        if (!editingVariant) return;

        const updatedVariants = variants.map(v =>
            (v.id === editingVariant.id || v.tempId === editingVariant.tempId)
                ? { ...v, ...variantData }
                : v
        );
        onChange(updatedVariants);
        setEditingVariant(null);
    };

    const handleDeleteVariant = (variant: Variant) => {
        if (window.confirm(`Delete variant ${variant.color} / ${variant.size}?`)) {
            onChange(variants.filter(v =>
                v.id !== variant.id && v.tempId !== variant.tempId
            ));
        }
    };

    const openEditModal = (variant: Variant) => {
        setEditingVariant(variant);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingVariant(null);
    };

    const generateSKU = (variant: Variant) => {
        if (productSku && variant.color && variant.size) {
            return `${productSku}-${variant.color.toUpperCase()}-${variant.size.toUpperCase()}`;
        }
        return 'N/A';
    };

    return (
        <Container>
            <Header>
                <Title>Product Variants ({variants.length})</Title>
                <AddButton onClick={() => setIsModalOpen(true)}>
                    <Plus size={16} />
                    Add Variant
                </AddButton>
            </Header>

            {variants.length === 0 ? (
                <EmptyState>
                    <Package size={48} style={{ opacity: 0.3 }} />
                    <p>No variants added yet. Click "Add Variant" to create size/color combinations.</p>
                </EmptyState>
            ) : (
                <VariantList>
                    {variants.map((variant) => (
                        <VariantCard key={variant.id || variant.tempId}>
                            <VariantInfo>
                                <VariantMain>
                                    <VariantLabel>
                                        {variant.color} / {variant.size}
                                    </VariantLabel>
                                    <Badge>Stock: {variant.stock_quantity}</Badge>
                                </VariantMain>
                                <VariantDetail>
                                    SKU: {generateSKU(variant)}
                                    {variant.cost_price && ` • Cost: $${variant.cost_price.toFixed(2)}`}
                                    {variant.barcode && ` • Barcode: ${variant.barcode}`}
                                </VariantDetail>
                            </VariantInfo>

                            <Actions>
                                <IconButton onClick={() => openEditModal(variant)} title="Edit variant">
                                    <Edit2 />
                                </IconButton>
                                <IconButton
                                    className="delete"
                                    onClick={() => handleDeleteVariant(variant)}
                                    title="Delete variant"
                                >
                                    <Trash2 />
                                </IconButton>
                            </Actions>
                        </VariantCard>
                    ))}
                </VariantList>
            )}

            <VariantFormModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSave={editingVariant ? handleEditVariant : handleAddVariant}
                initialData={editingVariant || undefined}
                productSku={productSku}
            />
        </Container>
    );
};

// Missing import
const Package = styled.div``;
