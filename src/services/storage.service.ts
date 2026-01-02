// ============================================
// STORAGE SERVICE - Abstracción para LocalStorage/API
// Permite cambiar fácilmente entre localStorage y API REST
// ============================================

import { v4 as uuidv4 } from 'uuid';

type EntityType = 'products' | 'clients' | 'invoices' | 'categories' | 'settings' | 'user' | 'pendingChanges';

// Interfaz abstracta para el storage
export interface IStorageAdapter {
  get<T>(key: EntityType): Promise<T | null>;
  set<T>(key: EntityType, value: T): Promise<void>;
  remove(key: EntityType): Promise<void>;
  clear(): Promise<void>;
}

// Implementación con LocalStorage
class LocalStorageAdapter implements IStorageAdapter {
  private prefix = 'inventario_app_';

  async get<T>(key: EntityType): Promise<T | null> {
    try {
      const item = localStorage.getItem(this.prefix + key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return null;
    }
  }

  async set<T>(key: EntityType, value: T): Promise<void> {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing ${key} to localStorage:`, error);
      throw error;
    }
  }

  async remove(key: EntityType): Promise<void> {
    localStorage.removeItem(this.prefix + key);
  }

  async clear(): Promise<void> {
    Object.keys(localStorage)
      .filter(key => key.startsWith(this.prefix))
      .forEach(key => localStorage.removeItem(key));
  }
}

// Placeholder para futura implementación de API REST
// class ApiStorageAdapter implements IStorageAdapter {
//   private baseUrl: string;
//   private token: string;
//   
//   constructor(baseUrl: string, token: string) {
//     this.baseUrl = baseUrl;
//     this.token = token;
//   }
//   
//   async get<T>(key: EntityType): Promise<T | null> {
//     const response = await fetch(`${this.baseUrl}/${key}`, {
//       headers: { 'Authorization': `Bearer ${this.token}` }
//     });
//     return response.json();
//   }
//   
//   async set<T>(key: EntityType, value: T): Promise<void> {
//     await fetch(`${this.baseUrl}/${key}`, {
//       method: 'POST',
//       headers: {
//         'Authorization': `Bearer ${this.token}`,
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify(value)
//     });
//   }
//   
//   async remove(key: EntityType): Promise<void> {
//     await fetch(`${this.baseUrl}/${key}`, {
//       method: 'DELETE',
//       headers: { 'Authorization': `Bearer ${this.token}` }
//     });
//   }
//   
//   async clear(): Promise<void> {
//     // Implement as needed
//   }
// }

// Servicio principal de storage
class StorageService {
  private adapter: IStorageAdapter;

  constructor(adapter: IStorageAdapter = new LocalStorageAdapter()) {
    this.adapter = adapter;
  }

  // Cambiar adaptador (útil para migrar a API)
  setAdapter(adapter: IStorageAdapter): void {
    this.adapter = adapter;
  }

  // Métodos genéricos CRUD
  async getAll<T extends { id: string }>(entity: EntityType): Promise<T[]> {
    const data = await this.adapter.get<T[]>(entity);
    return data || [];
  }

  async getById<T extends { id: string }>(entity: EntityType, id: string): Promise<T | null> {
    const items = await this.getAll<T>(entity);
    return items.find(item => item.id === id) || null;
  }

  async create<T extends { id: string }>(entity: EntityType, item: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const items = await this.getAll<T>(entity);
    const now = new Date().toISOString();
    
    const newItem = {
      ...item,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    } as unknown as T;

    items.push(newItem);
    await this.adapter.set(entity, items);
    
    return newItem;
  }

  async update<T extends { id: string; updatedAt: string }>(
    entity: EntityType,
    id: string,
    updates: Partial<T>
  ): Promise<T | null> {
    const items = await this.getAll<T>(entity);
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) return null;

    const updatedItem = {
      ...items[index],
      ...updates,
      id, // Asegurar que el ID no cambie
      updatedAt: new Date().toISOString(),
    };

    items[index] = updatedItem;
    await this.adapter.set(entity, items);
    
    return updatedItem;
  }

  async delete<T extends { id: string }>(entity: EntityType, id: string): Promise<boolean> {
    const items = await this.getAll<T>(entity);
    const filteredItems = items.filter(item => item.id !== id);
    
    if (filteredItems.length === items.length) return false;

    await this.adapter.set(entity, filteredItems);
    return true;
  }

  async bulkCreate<T extends { id: string }>(
    entity: EntityType,
    newItems: Array<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<T[]> {
    const items = await this.getAll<T>(entity);
    const now = new Date().toISOString();
    
    const createdItems = newItems.map(item => ({
      ...item,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    })) as unknown as T[];

    await this.adapter.set(entity, [...items, ...createdItems]);
    return createdItems;
  }

  async bulkUpdate<T extends { id: string; updatedAt: string }>(
    entity: EntityType,
    updates: Array<{ id: string; data: Partial<T> }>
  ): Promise<T[]> {
    const items = await this.getAll<T>(entity);
    const now = new Date().toISOString();
    
    const updatedItems = items.map(item => {
      const update = updates.find(u => u.id === item.id);
      if (update) {
        return { ...item, ...update.data, updatedAt: now };
      }
      return item;
    });

    await this.adapter.set(entity, updatedItems);
    return updatedItems;
  }

  async bulkDelete<T extends { id: string }>(entity: EntityType, ids: string[]): Promise<number> {
    const items = await this.getAll<T>(entity);
    const filteredItems = items.filter(item => !ids.includes(item.id));
    const deletedCount = items.length - filteredItems.length;

    await this.adapter.set(entity, filteredItems);
    return deletedCount;
  }

  // Método para obtener un valor simple (configuraciones, etc.)
  async getValue<T>(key: EntityType): Promise<T | null> {
    return this.adapter.get<T>(key);
  }

  // Método para establecer un valor simple
  async setValue<T>(key: EntityType, value: T): Promise<void> {
    return this.adapter.set(key, value);
  }

  // Limpiar todo el storage
  async clearAll(): Promise<void> {
    return this.adapter.clear();
  }
}

// Exportar instancia singleton
export const storageService = new StorageService();
export default storageService;
