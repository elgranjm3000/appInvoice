// ============================================
// AUTH SERVICE
// Manejo de autenticación local
// ============================================

import { User, LoginForm, RegisterForm, AppSettings } from '../types';
import storageService from './storage.service';

// Hash simple para demostración (en producción usar bcrypt)
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
};

interface StoredUser extends User {
  passwordHash: string;
}

class AuthService {
  private userKey = 'user' as const;
  private usersKey = 'users' as const;
  private sessionKey = 'session' as const;

  private async getUsers(): Promise<StoredUser[]> {
    const users = await storageService.getValue<StoredUser[]>('user' as any);
    return users || [];
  }

  private async saveUsers(users: StoredUser[]): Promise<void> {
    await storageService.setValue('user' as any, users);
  }

  async login(data: LoginForm): Promise<User> {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 500));

    const users = await this.getUsers();
    const user = users.find(
      u => u.email.toLowerCase() === data.email.toLowerCase()
    );

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (user.passwordHash !== simpleHash(data.password)) {
      throw new Error('Contraseña incorrecta');
    }

    // Guardar sesión
    const session = {
      userId: user.id,
      token: `session_${Date.now()}_${Math.random().toString(36)}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 días
    };

    await storageService.setValue(this.sessionKey as any, session);

    // Retornar usuario sin password
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async register(data: RegisterForm): Promise<User> {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 500));

    if (data.password !== data.confirmPassword) {
      throw new Error('Las contraseñas no coinciden');
    }

    if (!data.acceptTerms) {
      throw new Error('Debes aceptar los términos y condiciones');
    }

    const users = await this.getUsers();
    
    // Verificar si el email ya existe
    if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) {
      throw new Error('El email ya está registrado');
    }

    const now = new Date().toISOString();
    const newUser: StoredUser = {
      id: `user_${Date.now()}`,
      email: data.email.toLowerCase(),
      fullName: data.fullName,
      passwordHash: simpleHash(data.password),
      createdAt: now,
      updatedAt: now,
    };

    users.push(newUser);
    await this.saveUsers(users);

    // Iniciar sesión automáticamente
    const session = {
      userId: newUser.id,
      token: `session_${Date.now()}_${Math.random().toString(36)}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    await storageService.setValue(this.sessionKey as any, session);

    const { passwordHash, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  async logout(): Promise<void> {
    await storageService.setValue(this.sessionKey as any, null);
  }

  async getCurrentUser(): Promise<User | null> {
    const session = await storageService.getValue<{
      userId: string;
      token: string;
      expiresAt: string;
    }>(this.sessionKey as any);

    if (!session) return null;

    // Verificar si la sesión ha expirado
    if (new Date(session.expiresAt) < new Date()) {
      await this.logout();
      return null;
    }

    const users = await this.getUsers();
    const user = users.find(u => u.id === session.userId);

    if (!user) return null;

    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    const users = await this.getUsers();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
      throw new Error('Usuario no encontrado');
    }

    users[index] = {
      ...users[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    await this.saveUsers(users);

    const { passwordHash, ...userWithoutPassword } = users[index];
    return userWithoutPassword;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const users = await this.getUsers();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
      throw new Error('Usuario no encontrado');
    }

    if (users[index].passwordHash !== simpleHash(currentPassword)) {
      throw new Error('Contraseña actual incorrecta');
    }

    users[index].passwordHash = simpleHash(newPassword);
    users[index].updatedAt = new Date().toISOString();

    await this.saveUsers(users);
  }

  // Inicializar usuario demo
  async initializeDemoUser(): Promise<void> {
    const users = await this.getUsers();
    if (users.length > 0) return;

    const now = new Date().toISOString();
    const demoUser: StoredUser = {
      id: 'user_demo',
      email: 'demo@inventario.app',
      fullName: 'Usuario Demo',
      passwordHash: simpleHash('demo123'),
      createdAt: now,
      updatedAt: now,
    };

    await this.saveUsers([demoUser]);
  }
}

// Servicio de configuración
class SettingsService {
  private settingsKey = 'settings' as const;

  async get(): Promise<AppSettings> {
    const settings = await storageService.getValue<AppSettings>(this.settingsKey);
    
    return settings || {
      currency: 'USD',
      currencySymbol: '$',
      defaultTaxRate: 16,
      companyName: 'Mi Empresa',
      invoicePrefix: 'INV',
      theme: 'light',
    };
  }

  async update(data: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.get();
    const updated = { ...current, ...data };
    await storageService.setValue(this.settingsKey, updated);
    return updated;
  }
}

export const authService = new AuthService();
export const settingsService = new SettingsService();
export default authService;
