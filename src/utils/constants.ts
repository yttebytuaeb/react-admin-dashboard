export const API_URL = import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337';

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  SALES_STAFF: 'sales_staff',
  CLERK: 'clerk',
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
} as const;

export const INVENTORY_CHANGE_TYPES = {
  SALE: 'sale',
  RESTOCK: 'restock',
  REFUND: 'refund',
  MANUAL_ADJUSTMENT: 'manual_adjustment',
} as const;