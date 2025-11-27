import React, { useState } from 'react';
import styled from 'styled-components';
import { X, Save, AlertTriangle } from 'lucide-react';
import type { ProductVariant } from '../../types';

const Overlay = styled.div`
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

const ModalContainer = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  width: 100%;
  max-width: 500px;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-color);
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
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.25rem;
  
  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
`;

const ModalBody = styled.div`
  padding: 1.5rem;
`;

const ModalFooter = styled.div`
  padding: 1.5rem;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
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
  padding: 0.5rem 1rem;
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

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  min-height: 80px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
`;

const CancelButton = styled(Button)`
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  
  &:hover {
    background: var(--bg-tertiary);
  }
`;

const PrimaryButton = styled(Button)`
  background: var(--primary-600);
  border: 1px solid var(--primary-600);
  color: white;
  
  &:hover {
    background: var(--primary-700);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CurrentStock = styled.div`
  background: var(--bg-tertiary);
  padding: 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const StockValue = styled.span`
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
`;

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (variantId: string | number, newQuantity: number, reason: string, type: 'add' | 'subtract' | 'set') => Promise<void>;
  variant: ProductVariant | null;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  variant
}) => {
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'subtract' | 'set'>('add');
  const [quantity, setQuantity] = useState<number>(0);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !variant) return null;

  const currentStock = variant.attributes.stock_quantity;

  const getNewStock = () => {
    const qty = Number(quantity);
    if (adjustmentType === 'add') return currentStock + qty;
    if (adjustmentType === 'subtract') return currentStock - qty;
    return qty;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quantity || quantity < 0) return;

    setIsSubmitting(true);
    try {
      // Use documentId if available (Strapi v5), otherwise fallback to id
      const variantId = variant.documentId || variant.id;
      await onConfirm(variantId, Number(quantity), reason, adjustmentType);
      onClose();
      // Reset form
      setQuantity(0);
      setReason('');
      setAdjustmentType('add');
    } catch (error) {
      console.error('Failed to adjust stock:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Overlay onClick={onClose}>
      <ModalContainer onClick={e => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Adjust Stock</ModalTitle>
          <CloseButton onClick={onClose}>
            <X size={20} />
          </CloseButton>
        </ModalHeader>

        <form onSubmit={handleSubmit}>
          <ModalBody>
            <CurrentStock>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Product</div>
                <div style={{ fontWeight: 600 }}>{variant.attributes.product?.data?.attributes.name}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>
                  {variant.attributes.size} / {variant.attributes.color}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Current Stock</div>
                <StockValue>{currentStock}</StockValue>
              </div>
            </CurrentStock>

            <FormGroup>
              <Label>Adjustment Type</Label>
              <Select
                value={adjustmentType}
                onChange={(e) => setAdjustmentType(e.target.value as any)}
              >
                <option value="add">Add Stock (+)</option>
                <option value="subtract">Remove Stock (-)</option>
                <option value="set">Set Exact Quantity (=)</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>Quantity</Label>
              <Input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                required
              />
              <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>
                New Stock Level: <strong>{getNewStock()}</strong>
              </div>
            </FormGroup>

            <FormGroup>
              <Label>Reason (Optional)</Label>
              <TextArea
                placeholder="e.g., New shipment received, Damage, Inventory correction"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </FormGroup>
          </ModalBody>

          <ModalFooter>
            <CancelButton type="button" onClick={onClose}>
              Cancel
            </CancelButton>
            <PrimaryButton type="submit" disabled={isSubmitting || quantity <= 0}>
              <Save size={16} style={{ marginRight: '0.5rem' }} />
              {isSubmitting ? 'Saving...' : 'Save Adjustment'}
            </PrimaryButton>
          </ModalFooter>
        </form>
      </ModalContainer>
    </Overlay>
  );
};
