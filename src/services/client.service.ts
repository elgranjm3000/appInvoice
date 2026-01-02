// ============================================
// CLIENT SERVICE
// Manejo de operaciones de clientes
// ============================================

import { Client, ClientForm, ClientFilters } from '../types';
import storageService from './storage.service';

class ClientService {
  private entity = 'clients' as const;

  async getAll(filters?: ClientFilters): Promise<Client[]> {
    let clients = await storageService.getAll<Client>(this.entity);

    if (filters) {
      // Búsqueda
      if (filters.search) {
        const search = filters.search.toLowerCase();
        clients = clients.filter(
          c =>
            c.name.toLowerCase().includes(search) ||
            c.email.toLowerCase().includes(search) ||
            (c.phone && c.phone.includes(search)) ||
            (c.city && c.city.toLowerCase().includes(search))
        );
      }

      // Filtro por tipo
      if (filters.type && filters.type !== 'all') {
        clients = clients.filter(c => c.type === filters.type);
      }

      // Filtro por estado
      if (filters.status && filters.status !== 'all') {
        clients = clients.filter(c =>
          filters.status === 'active' ? c.isActive : !c.isActive
        );
      }
    }

    // Ordenar por nombre
    clients.sort((a, b) => a.name.localeCompare(b.name));

    return clients;
  }

  async getById(id: string): Promise<Client | null> {
    return storageService.getById<Client>(this.entity, id);
  }

  async create(data: ClientForm): Promise<Client> {
    return storageService.create<Client>(this.entity, {
      ...data,
      isActive: true,
    });
  }

  async update(id: string, data: Partial<ClientForm>): Promise<Client | null> {
    return storageService.update<Client>(this.entity, id, data);
  }

  async delete(id: string): Promise<boolean> {
    return storageService.delete<Client>(this.entity, id);
  }

  async toggleActive(id: string): Promise<Client | null> {
    const client = await this.getById(id);
    if (!client) return null;

    return this.update(id, { isActive: !client.isActive } as Partial<ClientForm>);
  }

  async getActiveClients(): Promise<Client[]> {
    const clients = await this.getAll();
    return clients.filter(c => c.isActive);
  }

  async searchByEmail(email: string): Promise<Client | null> {
    const clients = await this.getAll();
    return clients.find(c => c.email.toLowerCase() === email.toLowerCase()) || null;
  }

  // Datos iniciales de demostración
  async initializeDemoData(): Promise<void> {
    const existing = await this.getAll();
    if (existing.length > 0) return;

    const demoClients: Array<Omit<Client, 'id' | 'createdAt' | 'updatedAt'>> = [
      {
        name: 'Juan Pérez',
        email: 'juan.perez@gmail.com',
        phone: '+34 612 345 678',
        address: 'Calle Mayor 123',
        city: 'Madrid, España',
        type: 'individual',
        isActive: true,
      },
      {
        name: 'María García',
        email: 'maria.garcia@email.com',
        phone: '+34 655 890 123',
        city: 'Valencia, España',
        type: 'individual',
        isActive: true,
      },
      {
        name: 'Construcciones ABC',
        email: 'contacto@abc.es',
        phone: '+34 933 456 789',
        address: 'Avenida Industrial 45',
        city: 'Barcelona, España',
        type: 'company',
        taxId: 'B12345678',
        isActive: true,
      },
      {
        name: 'Lucia Fernandez',
        email: 'lucia.fer@outlook.com',
        city: 'Sevilla, España',
        type: 'individual',
        isActive: true,
      },
      {
        name: 'Carlos Ruiz',
        email: 'carlos.ruiz@example.com',
        city: 'Bilbao, España',
        type: 'individual',
        isActive: false,
      },
      {
        name: 'Empresa XYZ',
        email: 'info@empresaxyz.com',
        phone: '+34 917 654 321',
        address: 'Plaza Central 10',
        city: 'Madrid, España',
        type: 'company',
        taxId: 'A87654321',
        isActive: true,
      },
      {
        name: 'Tech Solutions SL',
        email: 'ventas@techsolutions.es',
        phone: '+34 961 234 567',
        address: 'Calle Innovación 8',
        city: 'Valencia, España',
        type: 'company',
        taxId: 'B98765432',
        isActive: true,
      },
      {
        name: 'Ana Martínez',
        email: 'ana.martinez@gmail.com',
        phone: '+34 678 901 234',
        city: 'Zaragoza, España',
        type: 'individual',
        isActive: true,
      },
    ];

    await storageService.bulkCreate<Client>(this.entity, demoClients);
  }
}

export const clientService = new ClientService();
export default clientService;
