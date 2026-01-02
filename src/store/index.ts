// ============================================
// ZUSTAND STORE
// Estado global de la aplicación
// ============================================

import { create } from 'zustand';
import { 
  User, 
  Product, 
  Client, 
  Invoice, 
  AppSettings,
  DashboardStats,
  ProductFilters,
  ClientFilters,
  InvoiceFilters,
  ProductForm,
  ClientForm,
  InvoiceForm,
  LoginForm,
  RegisterForm,
} from '../types';
import {
  authService,
  settingsService,
  productService,
  clientService,
  invoiceService,
} from '../services';

// ============================================
// AUTH STORE
// ============================================

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  
  login: (data: LoginForm) => Promise<boolean>;
  register: (data: RegisterForm) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,

  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.login(data);
      if (user) {
        set({ user, isAuthenticated: true, isLoading: false });
        return true;
      } else {
        set({ error: 'Credenciales incorrectas', isLoading: false });
        return false;
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al iniciar sesión',
        isLoading: false 
      });
      return false;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.register(data);
      if (user) {
        set({ user, isAuthenticated: true, isLoading: false });
        return true;
      } else {
        set({ error: 'Error al registrar', isLoading: false });
        return false;
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al registrar',
        isLoading: false 
      });
      return false;
    }
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const user = await authService.getCurrentUser();
      set({ 
        user, 
        isAuthenticated: !!user, 
        isLoading: false 
      });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

// ============================================
// PRODUCTS STORE
// ============================================

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  filters: ProductFilters;
  isLoading: boolean;
  error: string | null;

  fetchProducts: () => Promise<void>;
  getProduct: (id: string) => Promise<Product | null>;
  createProduct: (data: ProductForm) => Promise<Product>;
  updateProduct: (id: string, data: Partial<ProductForm>) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<boolean>;
  setFilters: (filters: Partial<ProductFilters>) => void;
  setSelectedProduct: (product: Product | null) => void;
  getLowStockProducts: () => Promise<Product[]>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  selectedProduct: null,
  filters: {
    search: '',
    category: 'all',
    stockStatus: 'all',
    sortBy: 'name',
    sortOrder: 'asc',
  },
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true });
    try {
      const products = await productService.getAll(get().filters);
      set({ products, isLoading: false, error: null });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar productos',
        isLoading: false 
      });
    }
  },

  getProduct: async (id) => {
    const product = await productService.getById(id);
    set({ selectedProduct: product });
    return product;
  },

  createProduct: async (data) => {
    const product = await productService.create(data);
    await get().fetchProducts();
    return product;
  },

  updateProduct: async (id, data) => {
    const product = await productService.update(id, data);
    await get().fetchProducts();
    return product;
  },

  deleteProduct: async (id) => {
    const success = await productService.delete(id);
    if (success) {
      await get().fetchProducts();
    }
    return success;
  },

  setFilters: (filters) => {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchProducts();
  },

  setSelectedProduct: (product) => set({ selectedProduct: product }),

  getLowStockProducts: async () => {
    return productService.getLowStockProducts(10);
  },
}));

// ============================================
// CLIENTS STORE
// ============================================

interface ClientState {
  clients: Client[];
  selectedClient: Client | null;
  filters: ClientFilters;
  isLoading: boolean;
  error: string | null;

  fetchClients: () => Promise<void>;
  getClient: (id: string) => Promise<Client | null>;
  createClient: (data: ClientForm) => Promise<Client>;
  updateClient: (id: string, data: Partial<ClientForm>) => Promise<Client | null>;
  deleteClient: (id: string) => Promise<boolean>;
  setFilters: (filters: Partial<ClientFilters>) => void;
  setSelectedClient: (client: Client | null) => void;
}

export const useClientStore = create<ClientState>((set, get) => ({
  clients: [],
  selectedClient: null,
  filters: {
    search: '',
    type: 'all',
    status: 'all',
  },
  isLoading: false,
  error: null,

  fetchClients: async () => {
    set({ isLoading: true });
    try {
      const clients = await clientService.getAll(get().filters);
      set({ clients, isLoading: false, error: null });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar clientes',
        isLoading: false 
      });
    }
  },

  getClient: async (id) => {
    const client = await clientService.getById(id);
    set({ selectedClient: client });
    return client;
  },

  createClient: async (data) => {
    const client = await clientService.create(data);
    await get().fetchClients();
    return client;
  },

  updateClient: async (id, data) => {
    const client = await clientService.update(id, data);
    await get().fetchClients();
    return client;
  },

  deleteClient: async (id) => {
    const success = await clientService.delete(id);
    if (success) {
      await get().fetchClients();
    }
    return success;
  },

  setFilters: (filters) => {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchClients();
  },

  setSelectedClient: (client) => set({ selectedClient: client }),
}));

// ============================================
// INVOICES STORE
// ============================================

interface InvoiceState {
  invoices: Invoice[];
  selectedInvoice: Invoice | null;
  filters: InvoiceFilters;
  isLoading: boolean;
  error: string | null;

  fetchInvoices: () => Promise<void>;
  getInvoice: (id: string) => Promise<Invoice | null>;
  createInvoice: (data: InvoiceForm) => Promise<Invoice>;
  updateInvoice: (id: string, data: Partial<Invoice>) => Promise<Invoice | null>;
  deleteInvoice: (id: string) => Promise<boolean>;
  updateStatus: (id: string, status: Invoice['status']) => Promise<Invoice | null>;
  setFilters: (filters: Partial<InvoiceFilters>) => void;
  setSelectedInvoice: (invoice: Invoice | null) => void;
  getRecentInvoices: () => Promise<Invoice[]>;
}

export const useInvoiceStore = create<InvoiceState>((set, get) => ({
  invoices: [],
  selectedInvoice: null,
  filters: {
    search: '',
    status: 'all',
  },
  isLoading: false,
  error: null,

  fetchInvoices: async () => {
    set({ isLoading: true });
    try {
      const invoices = await invoiceService.getAll(get().filters);
      set({ invoices, isLoading: false, error: null });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar facturas',
        isLoading: false 
      });
    }
  },

  getInvoice: async (id) => {
    const invoice = await invoiceService.getById(id);
    set({ selectedInvoice: invoice });
    return invoice;
  },

  createInvoice: async (data) => {
    const invoice = await invoiceService.create(data);
    await get().fetchInvoices();
    return invoice;
  },

  updateInvoice: async (id, data) => {
    const invoice = await invoiceService.update(id, data);
    await get().fetchInvoices();
    return invoice;
  },

  deleteInvoice: async (id) => {
    const success = await invoiceService.delete(id);
    if (success) {
      await get().fetchInvoices();
    }
    return success;
  },

  updateStatus: async (id, status) => {
    const invoice = await invoiceService.updateStatus(id, status);
    await get().fetchInvoices();
    return invoice;
  },

  setFilters: (filters) => {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchInvoices();
  },

  setSelectedInvoice: (invoice) => set({ selectedInvoice: invoice }),

  getRecentInvoices: async () => {
    return invoiceService.getRecentInvoices(5);
  },
}));

// ============================================
// SETTINGS STORE
// ============================================

interface SettingsState {
  settings: AppSettings;
  isLoading: boolean;

  fetchSettings: () => Promise<void>;
  updateSettings: (data: Partial<AppSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: {
    currency: 'USD',
    currencySymbol: '$',
    defaultTaxRate: 16,
    companyName: 'Mi Empresa',
    invoicePrefix: 'INV',
    theme: 'light',
  },
  isLoading: false,

  fetchSettings: async () => {
    set({ isLoading: true });
    const settings = await settingsService.get();
    set({ settings, isLoading: false });
  },

  updateSettings: async (data) => {
    const settings = await settingsService.update(data);
    set({ settings });
  },
}));

// ============================================
// DASHBOARD STORE
// ============================================

interface DashboardState {
  stats: DashboardStats;
  lowStockProducts: Product[];
  recentInvoices: Invoice[];
  isLoading: boolean;

  fetchDashboardData: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  stats: {
    totalSales: 0,
    salesTrend: 0,
    salesGoalPercentage: 0,
    lowStockCount: 0,
    pendingInvoicesCount: 0,
    totalProducts: 0,
    totalClients: 0,
  },
  lowStockProducts: [],
  recentInvoices: [],
  isLoading: false,

  fetchDashboardData: async () => {
    set({ isLoading: true });
    
    try {
      const [salesStats, lowStockProducts, recentInvoices, products, clients, pendingInvoices] = 
        await Promise.all([
          invoiceService.getSalesStats(),
          productService.getLowStockProducts(5),
          invoiceService.getRecentInvoices(5),
          productService.getAll(),
          clientService.getAll(),
          invoiceService.getPendingInvoices(),
        ]);

      set({
        stats: {
          totalSales: salesStats.total,
          salesTrend: salesStats.trend,
          salesGoalPercentage: salesStats.goalPercentage,
          lowStockCount: lowStockProducts.length,
          pendingInvoicesCount: pendingInvoices.length,
          totalProducts: products.length,
          totalClients: clients.length,
        },
        lowStockProducts,
        recentInvoices,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      set({ isLoading: false });
    }
  },
}));