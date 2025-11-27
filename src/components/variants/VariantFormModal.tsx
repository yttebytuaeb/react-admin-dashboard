import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { X } from 'lucide-react';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow-lg);
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
`;

const ModalTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;
  transition: all 0.2s;

  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
`;

const ModalBody = styled.div`
  padding: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
`;

const Input = styled.input`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);

  &:focus {
    outline: none;
    border-color: var(--primary-500);
  }
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid var(--border-color);
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  color: var(--text-secondary);

  &:hover {
    background: var(--bg-tertiary);
  }
`;

const PrimaryButton = styled(Button)`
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

const HelpText = styled.p`
  font-size: 0.75rem;
  color: var(--text-tertiary);
  margin: 0.25rem 0 0 0;
`;

export interface VariantFormData {
  size: string;
  color: string;
  stock_quantity: number;
  cost_price?: number;
  barcode?: string;
}

interface VariantFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (variant: VariantFormData) => void;
  initialData?: VariantFormData;
  productSku?: string;
}

export const VariantFormModal: React.FC<VariantFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  productSku
}) => {
  const [formData, setFormData] = useState<VariantFormData>({
    size: '',
    color: '',
    stock_quantity: 0,
    cost_price: 0,
    barcode: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        size: '',
        color: '',
        stock_quantity: 0,
        cost_price: 0,
        barcode: ''
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleChange = (field: keyof VariantFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateSKU = () => {
    if (productSku && formData.color && formData.size) {
      return `${productSku}-${formData.color.toUpperCase()}-${formData.size.toUpperCase()}`;
    }
    return 'SKU will be auto-generated';
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>{initialData ? 'Edit Variant' : 'Add New Variant'}</ModalTitle>
          <CloseButton onClick={onClose}>
            <X size={20} />
          </CloseButton>
        </ModalHeader>

        <div onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e as any)}>
          <ModalBody>
            <FormGroup>
              <Label>Color *</Label>
              <Input
                type="text"
                value={formData.color}
                onChange={(e) => handleChange('color', e.target.value)}
                placeholder="e.g., Red, Blue, Black"
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Size *</Label>
              <Input
                type="text"
                value={formData.size}
                onChange={(e) => handleChange('size', e.target.value)}
                placeholder="e.g., S, M, L, XL"
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Initial Stock Quantity *</Label>
              <Input
                type="number"
                value={formData.stock_quantity}
                onChange={(e) => handleChange('stock_quantity', parseInt(e.target.value) || 0)}
                min="0"
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Cost Price (Optional)</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.cost_price || ''}
                onChange={(e) => handleChange('cost_price', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </FormGroup>

            <FormGroup>
              <Label>Barcode (Optional)</Label>
              <Input
                type="text"
                value={formData.barcode || ''}
                onChange={(e) => handleChange('barcode', e.target.value)}
                placeholder="Enter barcode or leave empty"
              />
            </FormGroup>

            {productSku && (
              <FormGroup>
                <Label>SKU Preview</Label>
                <HelpText>{generateSKU()}</HelpText>
              </FormGroup>
            )}
          </ModalBody>

          <ModalFooter>
            <Button type="button" onClick={onClose}>
              Cancel
            </Button>
            <PrimaryButton type="button" onClick={(e) => handleSubmit(e as any)}>
              {initialData ? 'Update Variant' : 'Add Variant'}
            </PrimaryButton>
          </ModalFooter>
        </div>
      </ModalContent>
    </ModalOverlay>
  );
};
