# 📦 FacturApp - Sistema de Inventario y Facturación

<p align="center">
  <img src="docs/logo.png" alt="FacturApp Logo" width="120" />
</p>

<p align="center">
  <strong>Aplicación móvil y web para gestión de inventario y facturación</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Ionic-7.8.6-3880FF?style=flat-square&logo=ionic" alt="Ionic" />
  <img src="https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.4.5-3178C6?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Capacitor-Ready-119EFF?style=flat-square&logo=capacitor" alt="Capacitor" />
</p>

---

## 📱 Capturas de Pantalla

<p align="center">
  <img src="docs/screens/login.png" alt="Login" width="200" />
  <img src="docs/screens/dashboard.png" alt="Dashboard" width="200" />
  <img src="docs/screens/inventory.png" alt="Inventario" width="200" />
  <img src="docs/screens/invoice.png" alt="Factura" width="200" />
</p>

---

## ✨ Características

### 🏠 Dashboard
- **Resumen de ventas del mes** con indicador de tendencia
- **Barra de progreso** hacia el objetivo mensual
- **Acciones rápidas**: Nueva Factura, Escanear código, Nuevo Producto
- **Alertas de stock bajo** con scroll horizontal
- **Facturas recientes** con estado y monto

### 📦 Inventario
- Lista de productos con **búsqueda en tiempo real**
- **Filtros por categoría**: Todos, Bajo Stock, Categoría, Precio
- **Indicadores de stock** visuales:
  - 🔴 **Crítico** - Stock agotado
  - 🟡 **Bajo** - Por debajo del mínimo
  - 🟢 **Disponible** - Stock normal
- Vista de **tarjetas con imagen**, nombre, categoría y precio
- **FAB button** para agregar productos rápidamente

### 🛒 Detalle de Producto
- **Imagen del producto** con opción de cámara
- Campos editables: Nombre, SKU, Precio, Categoría
- **Control de stock** con botones +/- 
- Indicador visual del estado de stock
- Stock mínimo configurable
- Campo de descripción
- Botones de **Guardar** y **Eliminar**

### 🧾 Nueva Factura
- **Selector de cliente** con búsqueda
- **Fechas** de emisión y vencimiento
- **Lista de productos** con:
  - Imagen y nombre
  - Control de cantidad (+/-)
  - Precio unitario y total
  - Verificación de stock disponible
- **Botón agregar producto** con búsqueda
- Campo de **notas**
- **Resumen automático**:
  - Subtotal
  - Impuestos (configurable)
  - Descuento
  - **Total**
- Botones **Guardar** y **Enviar**

### 👥 Clientes
- Lista con **avatar** (iniciales o icono empresa)
- **Filtros**: Todos, Individuales, Empresas
- **Búsqueda** por nombre, email, teléfono
- Indicador de **cliente activo/inactivo**
- Badge de **tipo** (Individual/Empresa)
- Información de contacto (email, teléfono)
- Ubicación del cliente

### 👤 Detalle de Cliente
- **Avatar dinámico** con iniciales
- Selector de **tipo**: Individual o Empresa
- Campos: Nombre, Email, Teléfono, Ciudad, Dirección
- **NIF/CIF/RIF** para empresas
- Toggle de **cliente activo**
- Botones **Guardar** y **Eliminar**

### 📋 Lista de Facturas
- **Filtros por estado**: Todas, Pendientes, Pagadas, Canceladas
- Tarjetas con:
  - Icono de documento
  - Nombre del cliente
  - Número de factura y fecha
  - Monto total
  - **Badge de estado** colorizado

### 📄 Detalle de Factura
- **Banner de estado** (Pagada, Pendiente, Cancelada)
- Información del cliente
- Fechas de emisión y vencimiento
- Lista detallada de productos
- Resumen de totales
- Notas
- Botón **Marcar como Pagada**
- Opciones de **Imprimir** y **Compartir**

### ⚙️ Ajustes
- **Perfil de usuario** con avatar
- Configuración de **empresa**
- **Notificaciones** (toggle)
- **Modo oscuro** (toggle)
- Idioma y moneda
- Impuesto predeterminado
- Sincronización con API
- **Eliminar datos**
- **Cerrar sesión**

---

## 🛠️ Tecnologías

| Tecnología | Versión | Descripción |
|------------|---------|-------------|
| **Ionic Framework** | 7.8.6 | Framework UI híbrido |
| **React** | 18.3.1 | Biblioteca de UI |
| **TypeScript** | 5.4.5 | Tipado estático |
| **Zustand** | 4.5.4 | Estado global |
| **Vite** | 5.4.2 | Build tool |
| **date-fns** | 3.6.0 | Manejo de fechas |
| **Capacitor** | 5.x | Apps nativas |

---

## 📁 Estructura del Proyecto

```
src/
├── pages/                    # Páginas de la aplicación
│   ├── auth/
│   │   ├── LoginPage.tsx     # Inicio de sesión
│   │   └── RegisterPage.tsx  # Registro
│   ├── home/
│   │   └── HomePage.tsx      # Dashboard principal
│   ├── inventory/
│   │   ├── InventoryPage.tsx     # Lista de productos
│   │   └── ProductDetailPage.tsx # Detalle/edición producto
│   ├── invoices/
│   │   ├── InvoicesPage.tsx      # Lista de facturas
│   │   ├── NewInvoicePage.tsx    # Crear factura
│   │   └── InvoiceDetailPage.tsx # Detalle factura
│   ├── clients/
│   │   ├── ClientsPage.tsx       # Lista de clientes
│   │   └── ClientDetailPage.tsx  # Detalle/edición cliente
│   └── settings/
│       └── SettingsPage.tsx  # Configuración
├── services/                 # Capa de servicios
│   ├── storage.service.ts    # Abstracción de almacenamiento
│   ├── auth.service.ts       # Autenticación
│   ├── product.service.ts    # CRUD productos
│   ├── client.service.ts     # CRUD clientes
│   ├── invoice.service.ts    # CRUD facturas
│   └── index.ts              # Exportaciones
├── store/
│   └── index.ts              # Estado global (Zustand)
├── types/
│   └── index.ts              # Definiciones TypeScript
├── theme/
│   └── global.css            # Estilos globales
├── App.tsx                   # Componente raíz con rutas
└── main.tsx                  # Punto de entrada
```

---

## 🚀 Instalación

### Requisitos Previos
- Node.js 18+ o 20+
- npm o yarn

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/elgranjm3000/appInvoice.git
cd appInvoice

# 2. Instalar dependencias
npm install

# 3. Ejecutar en desarrollo
npm run dev

# 4. Abrir en el navegador
# http://localhost:8100
```

### Credenciales Demo
```
📧 Email: demo@inventario.app
🔑 Password: demo123
```

---

## 📱 Compilar para Móvil

### Android

```bash
# 1. Compilar la app web
npm run build

# 2. Agregar plataforma Android
npx cap add android

# 3. Sincronizar
npx cap sync android

# 4. Abrir en Android Studio
npx cap open android

# 5. Build > Build APK
```

### iOS

```bash
# 1. Compilar la app web
npm run build

# 2. Agregar plataforma iOS
npx cap add ios

# 3. Sincronizar
npx cap sync ios

# 4. Abrir en Xcode
npx cap open ios
```

---

## 🔄 Arquitectura Escalable

La aplicación está diseñada con una **arquitectura de capas** que permite escalar fácilmente de localStorage a una API REST:

### Patrón Adaptador de Almacenamiento

```typescript
// Interfaz abstracta
interface IStorageAdapter {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
}

// Implementación localStorage (actual)
class LocalStorageAdapter implements IStorageAdapter { ... }

// Implementación API REST (futura)
class ApiStorageAdapter implements IStorageAdapter { ... }
```

### Migración a API REST

```typescript
// Cambiar de localStorage a API
import { storageService } from './services';

// Configurar adaptador de API
const apiAdapter = new ApiStorageAdapter({
  baseUrl: 'https://tu-api.com/v1',
  token: 'tu-token-jwt'
});

storageService.setAdapter(apiAdapter);
// ¡Listo! La app ahora usa la API
```

---

## 📊 Modelos de Datos

### Producto
```typescript
interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  minStock: number;
  category: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}
```

### Cliente
```typescript
interface Client {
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
```

### Factura
```typescript
interface Invoice {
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
  status: 'draft' | 'pending' | 'paid' | 'cancelled';
  notes?: string;
  issueDate: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 🎨 Sistema de Diseño

### Colores
| Variable | Valor | Uso |
|----------|-------|-----|
| `--ion-color-primary` | `#2563EB` | Acciones principales |
| `--ion-color-success` | `#10B981` | Estados positivos |
| `--ion-color-warning` | `#F59E0B` | Alertas |
| `--ion-color-danger` | `#EF4444` | Errores, eliminar |

### Estados de Stock
| Estado | Color | Condición |
|--------|-------|-----------|
| Crítico | 🔴 Rojo | `stock === 0` |
| Bajo | 🟡 Amarillo | `stock <= minStock` |
| Disponible | 🟢 Verde | `stock > minStock` |

### Estados de Factura
| Estado | Color | Badge |
|--------|-------|-------|
| Borrador | 🟣 Púrpura | `draft` |
| Pendiente | 🟡 Amarillo | `pending` |
| Pagada | 🟢 Verde | `paid` |
| Cancelada | ⚫ Gris | `cancelled` |

---

## 🧪 Scripts Disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Compilar para producción
npm run preview  # Vista previa de producción
npm run lint     # Ejecutar linter
```

---

## 📄 Licencia

MIT License - ver [LICENSE](LICENSE) para más detalles.

---

## 👨‍💻 Autor

**Joseph Muentes**  
Full Stack Developer  
Caracas, Venezuela

---

<p align="center">
  Desarrollado con ❤️ usando Ionic + React + TypeScript
</p>