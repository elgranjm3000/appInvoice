// ============================================
// INVENTARIO APP - TYPE DEFINITIONS
// Arquitectura escalable para sincronización futura con API REST
// ============================================

// ============================================
// ENTIDADES PRINCIPALES
// ============================================

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  minStock: number;
  category: string;
  imageUrl?: string;
  imageBase64?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  type: 'individual' | 'company';
  taxId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  notes?: string;
  status: 'draft' | 'pending' | 'paid' | 'cancelled';
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color?: string;
  productCount: number;
}

// ============================================
// ESTADÍSTICAS Y REPORTES
// ============================================

export interface DashboardStats {
  totalSales: number;
  salesTrend: number;
  salesGoalPercentage: number;
  lowStockCount: number;
  pendingInvoicesCount: number;
  totalProducts: number;
  totalClients: number;
}

export interface SalesData {
  month: string;
  amount: number;
}

// ============================================
// FORMULARIOS Y VALIDACIÓN
// ============================================

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface ProductForm {
  name: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  minStock: number;
  category: string;
  imageUrl?: string;
  imageBase64?: string;
}

export interface ClientForm {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  type: 'individual' | 'company';
  taxId?: string;
}

export interface InvoiceForm {
  clientId: string;
  items: InvoiceItem[];
  taxRate: number;
  discount: number;
  notes?: string;
  issueDate: string;
  dueDate: string;
}

// ============================================
// FILTROS Y BÚSQUEDA
// ============================================

export interface ProductFilters {
  search: string;
  category: string;
  stockStatus: 'all' | 'low' | 'out' | 'available';
  sortBy: 'name' | 'price' | 'stock' | 'createdAt';
  sortOrder: 'asc' | 'desc';
}

export interface ClientFilters {
  search: string;
  type: 'all' | 'individual' | 'company';
  status: 'all' | 'active' | 'inactive';
}

export interface InvoiceFilters {
  search: string;
  status: 'all' | 'draft' | 'pending' | 'paid' | 'cancelled';
  dateFrom?: string;
  dateTo?: string;
}

// ============================================
// RESPUESTAS DE API (Para sincronización futura)
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================
// SINCRONIZACIÓN
// ============================================

export interface SyncStatus {
  lastSyncAt?: string;
  pendingChanges: number;
  isSyncing: boolean;
  error?: string;
}

export interface PendingChange {
  id: string;
  entity: 'product' | 'client' | 'invoice';
  action: 'create' | 'update' | 'delete';
  data: unknown;
  createdAt: string;
}

// ============================================
// CONFIGURACIÓN DE LA APP
// ============================================

export interface AppSettings {
  currency: string;
  currencySymbol: string;
  defaultTaxRate: number;
  companyName: string;
  companyEmail?: string;
  companyPhone?: string;
  companyAddress?: string;
  invoicePrefix: string;
  theme: 'light' | 'dark' | 'system';
}

// ============================================
// NOTIFICACIONES
// ============================================

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// ============================================
// ESTADOS DE STOCK
// ============================================

export type StockStatus = 'critical' | 'low' | 'available' | 'outOfStock';

export const getStockStatus = (product: Product): StockStatus => {
  if (product.stock === 0) return 'outOfStock';
  if (product.stock <= product.minStock * 0.5) return 'critical';
  if (product.stock <= product.minStock) return 'low';
  return 'available';
};

export const getStockStatusColor = (status: StockStatus): string => {
  switch (status) {
    case 'critical': return 'danger';
    case 'low': return 'warning';
    case 'outOfStock': return 'medium';
    case 'available': return 'success';
  }
};

export const getStockStatusLabel = (status: StockStatus): string => {
  switch (status) {
    case 'critical': return 'Crítico';
    case 'low': return 'Bajo';
    case 'outOfStock': return 'Agotado';
    case 'available': return 'Disponible';
  }
};
