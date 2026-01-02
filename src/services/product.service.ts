// ============================================
// PRODUCT SERVICE
// Manejo de operaciones de productos
// ============================================

import { Product, ProductForm, ProductFilters, Category, getStockStatus } from '../types';
import storageService from './storage.service';

class ProductService {
  private entity = 'products' as const;

  async getAll(filters?: ProductFilters): Promise<Product[]> {
    let products = await storageService.getAll<Product>(this.entity);

    if (filters) {
      // Búsqueda
      if (filters.search) {
        const search = filters.search.toLowerCase();
        products = products.filter(
          p =>
            p.name.toLowerCase().includes(search) ||
            p.sku.toLowerCase().includes(search) ||
            p.description.toLowerCase().includes(search)
        );
      }

      // Filtro por categoría
      if (filters.category && filters.category !== 'all') {
        products = products.filter(p => p.category === filters.category);
      }

      // Filtro por estado de stock
      if (filters.stockStatus && filters.stockStatus !== 'all') {
        products = products.filter(p => {
          const status = getStockStatus(p);
          switch (filters.stockStatus) {
            case 'low':
              return status === 'low' || status === 'critical';
            case 'out':
              return status === 'outOfStock';
            case 'available':
              return status === 'available';
            default:
              return true;
          }
        });
      }

      // Ordenamiento
      products.sort((a, b) => {
        let comparison = 0;
        switch (filters.sortBy) {
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'price':
            comparison = a.price - b.price;
            break;
          case 'stock':
            comparison = a.stock - b.stock;
            break;
          case 'createdAt':
            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            break;
        }
        return filters.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    return products;
  }

  async getById(id: string): Promise<Product | null> {
    return storageService.getById<Product>(this.entity, id);
  }

  async create(data: ProductForm): Promise<Product> {
    return storageService.create<Product>(this.entity, {
      ...data,
      minStock: data.minStock || 5,
    });
  }

  async update(id: string, data: Partial<ProductForm>): Promise<Product | null> {
    return storageService.update<Product>(this.entity, id, data);
  }

  async delete(id: string): Promise<boolean> {
    return storageService.delete<Product>(this.entity, id);
  }

  async updateStock(id: string, quantity: number): Promise<Product | null> {
    const product = await this.getById(id);
    if (!product) return null;

    const newStock = product.stock + quantity;
    if (newStock < 0) throw new Error('Stock insuficiente');

    return this.update(id, { stock: newStock });
  }

  async getLowStockProducts(limit?: number): Promise<Product[]> {
    const products = await this.getAll();
    const lowStock = products.filter(p => {
      const status = getStockStatus(p);
      return status === 'low' || status === 'critical';
    });

    lowStock.sort((a, b) => a.stock - b.stock);

    return limit ? lowStock.slice(0, limit) : lowStock;
  }

  async getCategories(): Promise<Category[]> {
    const products = await this.getAll();
    const categoryMap = new Map<string, number>();

    products.forEach(p => {
      const count = categoryMap.get(p.category) || 0;
      categoryMap.set(p.category, count + 1);
    });

    return Array.from(categoryMap.entries()).map(([name, productCount]) => ({
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      productCount,
    }));
  }

  async searchByBarcode(barcode: string): Promise<Product | null> {
    const products = await this.getAll();
    return products.find(p => p.sku === barcode) || null;
  }

  // Datos iniciales de demostración
  async initializeDemoData(): Promise<void> {
    const existing = await this.getAll();
    if (existing.length > 0) return;

    const demoProducts: Array<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>> = [
      {
        name: 'Teclado Mecánico RGB',
        sku: 'TEC-MEC-001',
        description: 'Teclado mecánico con switches Cherry MX Blue y retroiluminación RGB personalizable.',
        price: 85.00,
        stock: 12,
        minStock: 5,
        category: 'Periféricos',
        imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=400',
      },
      {
        name: 'Monitor IPS 24"',
        sku: 'MON-IPS-024',
        description: 'Monitor IPS de 24 pulgadas, resolución Full HD, 75Hz, tiempo de respuesta 5ms.',
        price: 150.00,
        stock: 4,
        minStock: 3,
        category: 'Monitores',
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400',
      },
      {
        name: 'Mouse Inalámbrico',
        sku: 'MOU-INL-001',
        description: 'Mouse inalámbrico ergonómico con sensor óptico de 1600 DPI.',
        price: 25.00,
        stock: 0,
        minStock: 10,
        category: 'Accesorios',
        imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400',
      },
      {
        name: 'Silla Ergonómica',
        sku: 'SIL-ERG-001',
        description: 'Silla de oficina ergonómica con soporte lumbar ajustable y reposabrazos.',
        price: 220.00,
        stock: 8,
        minStock: 3,
        category: 'Mobiliario',
        imageUrl: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400',
      },
      {
        name: 'Auriculares Pro',
        sku: 'AUR-PRO-001',
        description: 'Auriculares over-ear con cancelación activa de ruido y micrófono integrado.',
        price: 199.99,
        stock: 25,
        minStock: 5,
        category: 'Audio',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      },
      {
        name: 'Tornillos 2in',
        sku: 'TOR-2IN-001',
        description: 'Caja de tornillos de 2 pulgadas, acero galvanizado, 100 unidades.',
        price: 2.50,
        stock: 5,
        minStock: 20,
        category: 'Ferretería',
        imageUrl: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400',
      },
      {
        name: 'Martillo Pro',
        sku: 'MRT-PRO-001',
        description: 'Martillo profesional con mango ergonómico de fibra de vidrio.',
        price: 24.50,
        stock: 2,
        minStock: 5,
        category: 'Ferretería',
        imageUrl: 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400',
      },
      {
        name: 'Pintura Acrílica',
        sku: 'PIN-ACR-001',
        description: 'Pintura acrílica para interiores, color blanco mate, 4 litros.',
        price: 35.00,
        stock: 15,
        minStock: 8,
        category: 'Pinturas',
        imageUrl: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400',
      },
    ];

    await storageService.bulkCreate<Product>(this.entity, demoProducts);
  }
}

export const productService = new ProductService();
export default productService;
