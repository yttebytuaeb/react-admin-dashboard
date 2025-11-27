import React from 'react';
import styled from 'styled-components';
import { Trash2, AlertTriangle, Info } from 'lucide-react';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info';
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
`;

const DialogContainer = styled.div`
  background: var(--bg-primary);
  border-radius: 0.75rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  text-align: center;
`;

const IconContainer = styled.div<{ $variant: 'danger' | 'warning' | 'info' }>`
  width: 80px;
  height: 80px;
  margin: 0 auto 1.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  
  ${props => {
        switch (props.$variant) {
            case 'danger':
                return `
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          color: var(--error-600);
        `;
            case 'warning':
                return `
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          color: var(--warning-600);
        `;
            default:
                return `
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: var(--primary-600);
        `;
        }
    }}
`;

const Title = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
`;

const Message = styled.p`
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 2rem;
  line-height: 1.5;
`;

const ButtonGroup = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
`;

const CancelButton = styled(Button)`
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  
  &:hover {
    background: var(--bg-tertiary);
  }
`;

const ConfirmButton = styled(Button) <{ $variant: 'danger' | 'warning' | 'info' }>`
  color: white;
  
  ${props => {
        switch (props.$variant) {
            case 'danger':
                return `
          background: var(--error-600);
          &:hover { background: var(--error-700); }
        `;
            case 'warning':
                return `
          background: var(--warning-600);
          &:hover { background: var(--warning-700); }
        `;
            default:
                return `
          background: var(--primary-600);
          &:hover { background: var(--primary-700); }
        `;
        }
    }}
`;

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger'
}) => {
    if (!isOpen) return null;

    const getIcon = () => {
        switch (variant) {
            case 'danger':
                return <Trash2 size={40} />;
            case 'warning':
                return <AlertTriangle size={40} />;
            default:
                return <Info size={40} />;
        }
    };

    return (
        <Overlay onClick={onClose}>
            <DialogContainer onClick={(e) => e.stopPropagation()}>
                <IconContainer $variant={variant}>
                    {getIcon()}
                </IconContainer>
                <Title>{title}</Title>
                <Message>{message}</Message>
                <ButtonGroup>
                    <CancelButton onClick={onClose}>
                        {cancelText}
                    </CancelButton>
                    <ConfirmButton
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        $variant={variant}
                    >
                        {confirmText}
                    </ConfirmButton>
                </ButtonGroup>
            </DialogContainer>
        </Overlay>
    );
};
