// Base Strapi types
export interface StrapiResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiEntity {
  id: number;
  documentId?: string;
  attributes: any;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
}

// Auth types
export interface User {
  id: number;
  documentId?: string;
  username: string;
  email: string;
  firstname?: string;
  lastname?: string;
  provider?: string;
  confirmed?: boolean;
  blocked?: boolean;
  role?: {
    id: number;
    name: string;
    description: string;
    type: string;
  };
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  jwt: string;
  user: User;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  firstname: string;
  lastname: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}


export interface CustomerAddress {
  id: number;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault?: boolean;
}

export interface Customer {
  id: number;
  attributes: {
    firebase_uid: string;
    email: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    addresses: CustomerAddress[];
    total_orders: number;
    total_spent: number;
    last_order_date?: string;
    orders?: {
      data: Order[];
    };
    createdAt: string;
    updatedAt: string;
  };
}


export interface Category {
  id: number;
  documentId?: string;
  attributes: {
    name: string;
    description?: string;
    is_active: boolean;
    products?: {
      data: Product[];
    };
    createdAt: string;
    updatedAt: string;
  };
}

// Product types
export interface ProductImage {
  id: number;
  attributes: {
    url: string;
    name: string;
    alternativeText?: string;
    caption?: string;
  };
}

export interface Product {
  id: number;
  documentId?: string;
  attributes: {
    name: string;
    description?: string;
    base_price: number;
    sku: string;
    images: {
      data: ProductImage[];
    };
    category?: {
      data: Category;
    };
    is_active: boolean;
    low_stock_threshold: number;
    product_variants?: {
      data: ProductVariant[];
    };
    createdAt: string;
    updatedAt: string;
  };
}

// Update ProductVariant interface
export interface ProductVariant {
  id: number;
  documentId?: string;
  attributes: {
    size: string;
    color: string;
    stock_quantity: number;
    reserved_quantity: number;
    available_quantity: number;
    barcode?: string;
    cost_price?: string;
    sku?: string;
    product?: {
      data: Product;
    };
    order_items?: {
      data: OrderItem[];
    };
    inventory_transactions?: {
      data: InventoryTransaction[];
    };
    notifications?: {
      data: Notification[];
    };
    createdAt: string;
    updatedAt: string;
  };
}

// Add ProductInput type for form submissions
export interface ProductInput {
  name: string;
  description?: string;
  base_price: number;
  sku: string;
  category?: number | null;
  is_active: boolean;
  low_stock_threshold: number;
  images?: number[];
}

// Order types
export interface ShippingAddress {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
}

export interface Order {
  id: number;
  attributes: {
    order_number: string;
    total_amount: number;
    payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
    shipping_address: ShippingAddress;
    customer_notes?: string;
    internal_notes?: string;
    customer?: {
      data: Customer;
    };
    order_items?: {
      data: OrderItem[];
    };
    createdAt: string;
    updatedAt: string;
  };
}

// Order Item types
export interface OrderItem {
  id: number;
  attributes: {
    quantity: number;
    unit_price: number;
    total_price: number;
    order?: {
      data: Order;
    };
    product_variant?: {
      data: ProductVariant;
    };
    refund?: {
      data: Refund;
    };
    createdAt: string;
    updatedAt: string;
  };
}

// Inventory Transaction types
export interface InventoryTransaction {
  id: number;
  attributes: {
    change_type: 'sale' | 'restock' | 'refund' | 'manual_adjustment';
    quantity_change: number;
    reason?: string;
    variant?: {
      data: ProductVariant;
    };
    createdAt: string;
    updatedAt: string;
  };
}

// Notification types
export interface Notification {
  id: number;
  attributes: {
    message: string;
    type: 'low_stock' | 'order_update';
    is_read: boolean;
    related_variant?: {
      data: ProductVariant;
    };
    createdAt: string;
    updatedAt: string;
  };
}

// Refund types
export interface Refund {
  id: number;
  attributes: {
    amount: number;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected';
    order_item?: {
      data: OrderItem;
    };
    createdAt: string;
    updatedAt: string;
  };
}