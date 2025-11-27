export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'ETB',
  }).format(amount);
};

export const formatDate = (date: string | Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
};

export const formatDateTime = (date: string | Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

export const formatStockStatus = (quantity: number, threshold: number = 10): string => {
  if (quantity === 0) return 'Out of Stock';
  if (quantity <= threshold) return 'Low Stock';
  return 'In Stock';
};

export const generateSKU = (name: string, color: string, size: string): string => {
  const prefix = name.substring(0, 3).toUpperCase();
  const colorCode = color.substring(0, 2).toUpperCase();
  const sizeCode = size.toUpperCase();
  return `${prefix}-${colorCode}-${sizeCode}`;
};