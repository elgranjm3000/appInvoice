// ============================================
// INVOICE SERVICE
// Manejo de operaciones de facturación
// ============================================

import { Invoice, InvoiceItem, InvoiceFilters, InvoiceForm, Product } from '../types';
import storageService from './storage.service';
import { productService } from './product.service';
import { clientService } from './client.service';

class InvoiceService {
  private entity = 'invoices' as const;

  private async getNextInvoiceNumber(): Promise<string> {
    const invoices = await this.getAll();
    const prefix = 'INV';
    const year = new Date().getFullYear().toString().slice(-2);
    
    const lastInvoice = invoices
      .filter(inv => inv.invoiceNumber.startsWith(`${prefix}-${year}`))
      .sort((a, b) => b.invoiceNumber.localeCompare(a.invoiceNumber))[0];

    if (lastInvoice) {
      const lastNumber = parseInt(lastInvoice.invoiceNumber.split('-')[2]) || 0;
      return `${prefix}-${year}${(lastNumber + 1).toString().padStart(4, '0')}`;
    }

    return `${prefix}-${year}0001`;
  }

  async getAll(filters?: InvoiceFilters): Promise<Invoice[]> {
    let invoices = await storageService.getAll<Invoice>(this.entity);

    if (filters) {
      // Búsqueda
      if (filters.search) {
        const search = filters.search.toLowerCase();
        invoices = invoices.filter(
          inv =>
            inv.invoiceNumber.toLowerCase().includes(search) ||
            inv.clientName.toLowerCase().includes(search)
        );
      }

      // Filtro por estado
      if (filters.status && filters.status !== 'all') {
        invoices = invoices.filter(inv => inv.status === filters.status);
      }

      // Filtro por fecha desde
      if (filters.dateFrom) {
        const from = new Date(filters.dateFrom);
        invoices = invoices.filter(inv => new Date(inv.issueDate) >= from);
      }

      // Filtro por fecha hasta
      if (filters.dateTo) {
        const to = new Date(filters.dateTo);
        invoices = invoices.filter(inv => new Date(inv.issueDate) <= to);
      }
    }

    // Ordenar por fecha de creación (más reciente primero)
    invoices.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return invoices;
  }

  async getById(id: string): Promise<Invoice | null> {
    return storageService.getById<Invoice>(this.entity, id);
  }

  async create(data: InvoiceForm): Promise<Invoice> {
    const client = await clientService.getById(data.clientId);
    if (!client) throw new Error('Cliente no encontrado');

    const invoiceNumber = await this.getNextInvoiceNumber();

    // Calcular totales
    const subtotal = data.items.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = subtotal * (data.taxRate / 100);
    const total = subtotal + taxAmount - data.discount;

    // Actualizar stock de productos
    for (const item of data.items) {
      await productService.updateStock(item.productId, -item.quantity);
    }

    return storageService.create<Invoice>(this.entity, {
      ...data,
      invoiceNumber,
      clientName: client.name,
      subtotal,
      taxAmount,
      total,
      status: 'pending',
    });
  }

  async update(id: string, data: Partial<Invoice>): Promise<Invoice | null> {
    return storageService.update<Invoice>(this.entity, id, data);
  }

  async delete(id: string): Promise<boolean> {
    const invoice = await this.getById(id);
    if (!invoice) return false;

    // Restaurar stock si la factura no estaba cancelada
    if (invoice.status !== 'cancelled') {
      for (const item of invoice.items) {
        await productService.updateStock(item.productId, item.quantity);
      }
    }

    return storageService.delete<Invoice>(this.entity, id);
  }

  async updateStatus(id: string, status: Invoice['status']): Promise<Invoice | null> {
    const invoice = await this.getById(id);
    if (!invoice) return null;

    // Si se cancela, restaurar stock
    if (status === 'cancelled' && invoice.status !== 'cancelled') {
      for (const item of invoice.items) {
        await productService.updateStock(item.productId, item.quantity);
      }
    }

    // Si se reactiva desde cancelada, descontar stock
    if (invoice.status === 'cancelled' && status !== 'cancelled') {
      for (const item of invoice.items) {
        await productService.updateStock(item.productId, -item.quantity);
      }
    }

    const updates: Partial<Invoice> = { status };
    if (status === 'paid') {
      updates.paidDate = new Date().toISOString();
    }

    return this.update(id, updates);
  }

  async getRecentInvoices(limit: number = 5): Promise<Invoice[]> {
    const invoices = await this.getAll();
    return invoices.slice(0, limit);
  }

  async getPendingInvoices(): Promise<Invoice[]> {
    return this.getAll({ search: '', status: 'pending' });
  }

  async getMonthlyTotal(year: number, month: number): Promise<number> {
    const invoices = await this.getAll();
    
    return invoices
      .filter(inv => {
        if (inv.status === 'cancelled') return false;
        const date = new Date(inv.issueDate);
        return date.getFullYear() === year && date.getMonth() === month;
      })
      .reduce((sum, inv) => sum + inv.total, 0);
  }

  async getSalesStats(): Promise<{ total: number; trend: number; goalPercentage: number }> {
    const now = new Date();
    const currentMonth = await this.getMonthlyTotal(now.getFullYear(), now.getMonth());
    
    const lastMonth = now.getMonth() === 0
      ? await this.getMonthlyTotal(now.getFullYear() - 1, 11)
      : await this.getMonthlyTotal(now.getFullYear(), now.getMonth() - 1);

    const trend = lastMonth > 0 
      ? Math.round(((currentMonth - lastMonth) / lastMonth) * 100)
      : 0;

    // Objetivo mensual de ejemplo: $15,000
    const goalPercentage = Math.round((currentMonth / 15000) * 100);

    return {
      total: currentMonth,
      trend,
      goalPercentage: Math.min(goalPercentage, 100),
    };
  }

  async getInvoicesByClient(clientId: string): Promise<Invoice[]> {
    const invoices = await this.getAll();
    return invoices.filter(inv => inv.clientId === clientId);
  }

  // Crear un item de factura a partir de un producto
  createInvoiceItem(product: Product, quantity: number): InvoiceItem {
    return {
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      quantity,
      unitPrice: product.price,
      total: product.price * quantity,
    };
  }

  // Datos iniciales de demostración
  async initializeDemoData(): Promise<void> {
    const existing = await this.getAll();
    if (existing.length > 0) return;

    const clients = await clientService.getAll();
    const products = await productService.getAll();

    if (clients.length === 0 || products.length === 0) return;

    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const lastWeek = new Date(now);
    lastWeek.setDate(lastWeek.getDate() - 7);

    const demoInvoices: Array<Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>> = [
      {
        invoiceNumber: 'INV-250023',
        clientId: clients[0].id,
        clientName: clients[0].name,
        items: [
          this.createInvoiceItem(products[0], 2),
          this.createInvoiceItem(products[1], 1),
        ],
        subtotal: 320.00,
        taxRate: 16,
        taxAmount: 51.20,
        discount: 0,
        total: 371.20,
        notes: '',
        status: 'paid',
        issueDate: lastWeek.toISOString(),
        dueDate: now.toISOString(),
        paidDate: yesterday.toISOString(),
      },
      {
        invoiceNumber: 'INV-250024',
        clientId: clients[5].id,
        clientName: clients[5].name,
        items: [
          this.createInvoiceItem(products[3], 4),
          this.createInvoiceItem(products[4], 2),
        ],
        subtotal: 1279.98,
        taxRate: 16,
        taxAmount: 204.80,
        discount: 0,
        total: 1484.78,
        notes: 'Entrega en oficina central',
        status: 'paid',
        issueDate: new Date(now.getFullYear(), now.getMonth(), 22).toISOString(),
        dueDate: new Date(now.getFullYear(), now.getMonth(), 29).toISOString(),
        paidDate: new Date(now.getFullYear(), now.getMonth(), 25).toISOString(),
      },
      {
        invoiceNumber: 'INV-250025',
        clientId: clients[2].id,
        clientName: clients[2].name,
        items: [
          this.createInvoiceItem(products[5], 50),
          this.createInvoiceItem(products[6], 10),
        ],
        subtotal: 370.00,
        taxRate: 16,
        taxAmount: 59.20,
        discount: 0,
        total: 429.20,
        notes: '',
        status: 'pending',
        issueDate: yesterday.toISOString(),
        dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // Insertar directamente sin actualizar stock (ya que son datos demo)
    for (const invoice of demoInvoices) {
      await storageService.create<Invoice>(this.entity, invoice);
    }
  }
}

export const invoiceService = new InvoiceService();
export default invoiceService;
