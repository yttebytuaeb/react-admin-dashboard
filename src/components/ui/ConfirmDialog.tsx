import React from 'react';
import styled from 'styled-components';
import { Modal } from './Model';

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

const Message = styled.p`
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
`;

const CancelButton = styled(Button)`
  background: white;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  
  &:hover {
    background: var(--bg-tertiary);
  }
`;

const ConfirmButton = styled(Button) <{ $variant: 'danger' | 'warning' | 'info' }>`
  color: white;
  border: none;
  
  ${props => {
        switch (props.$variant) {
            case 'danger':
                return 'background: var(--error-600); &:hover { background: var(--error-700); }';
            case 'warning':
                return 'background: var(--warning-600); &:hover { background: var(--warning-700); }';
            default:
                return 'background: var(--primary-600); &:hover { background: var(--primary-700); }';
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
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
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
        </Modal>
    );
};
