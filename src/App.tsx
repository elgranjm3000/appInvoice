import React, { useEffect, useState } from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonRouterOutlet,
  IonTabs,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
  IonSpinner,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import {
  homeOutline,
  cubeOutline,
  documentTextOutline,
  peopleOutline,
  settingsOutline,
} from 'ionicons/icons';

// Theme
import './theme/global.css';

// Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import HomePage from './pages/home/HomePage';
import InventoryPage from './pages/inventory/InventoryPage';
import ProductDetailPage from './pages/inventory/ProductDetailPage';
import ClientsPage from './pages/clients/ClientsPage';
import ClientDetailPage from './pages/clients/ClientDetailPage';
import InvoicesPage from './pages/invoices/InvoicesPage';
import NewInvoicePage from './pages/invoices/NewInvoicePage';
import InvoiceDetailPage from './pages/invoices/InvoiceDetailPage';
import SettingsPage from './pages/settings/SettingsPage';

// Store & Services
import { useAuthStore, useSettingsStore } from './store';
import { authService, productService, clientService, invoiceService } from './services';

setupIonicReact({
  mode: 'ios',
});

// Main Tabs Component
const MainTabs: React.FC = () => {
  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route exact path="/tabs/home" component={HomePage} />
        <Route exact path="/tabs/inventory" component={InventoryPage} />
        <Route exact path="/tabs/invoices" component={InvoicesPage} />
        <Route exact path="/tabs/clients" component={ClientsPage} />
        <Route exact path="/tabs/settings" component={SettingsPage} />
        <Route exact path="/tabs">
          <Redirect to="/tabs/home" />
        </Route>
      </IonRouterOutlet>

      <IonTabBar slot="bottom">
        <IonTabButton tab="home" href="/tabs/home">
          <IonIcon icon={homeOutline} />
          <IonLabel>Inicio</IonLabel>
        </IonTabButton>

        <IonTabButton tab="inventory" href="/tabs/inventory">
          <IonIcon icon={cubeOutline} />
          <IonLabel>Inventario</IonLabel>
        </IonTabButton>

        <IonTabButton tab="invoices" href="/tabs/invoices">
          <IonIcon icon={documentTextOutline} />
          <IonLabel>Facturas</IonLabel>
        </IonTabButton>

        <IonTabButton tab="clients" href="/tabs/clients">
          <IonIcon icon={peopleOutline} />
          <IonLabel>Clientes</IonLabel>
        </IonTabButton>

        <IonTabButton tab="settings" href="/tabs/settings">
          <IonIcon icon={settingsOutline} />
          <IonLabel>Ajustes</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
};

const App: React.FC = () => {
  const { checkAuth, isLoading, isAuthenticated } = useAuthStore();
  const { fetchSettings } = useSettingsStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      await authService.initializeDemoUser();
      await productService.initializeDemoData();
      await clientService.initializeDemoData();
      await invoiceService.initializeDemoData();
      await checkAuth();
      await fetchSettings();
      setIsInitialized(true);
    };

    initializeApp();
  }, []);

  if (!isInitialized || isLoading) {
    return (
      <IonApp>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          gap: '16px',
        }}>
          <IonSpinner name="crescent" />
          <span style={{ color: 'var(--text-muted)' }}>Cargando...</span>
        </div>
      </IonApp>
    );
  }

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/login" component={LoginPage} />
          <Route exact path="/register" component={RegisterPage} />
          
          {/* Product Routes */}
          <Route exact path="/product/new" component={ProductDetailPage} />
          <Route exact path="/product/:id" component={ProductDetailPage} />
          
          {/* Invoice Routes */}
          <Route exact path="/invoices/new" component={NewInvoicePage} />
          <Route exact path="/invoice/:id" component={InvoiceDetailPage} />
          
          {/* Client Routes */}
          <Route exact path="/client/new" component={ClientDetailPage} />
          <Route exact path="/client/:id" component={ClientDetailPage} />
          
          {/* Main Tabs */}
          <Route path="/tabs" component={MainTabs} />
          
          {/* Root Redirect */}
          <Route exact path="/">
            {isAuthenticated ? <Redirect to="/tabs/home" /> : <Redirect to="/login" />}
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;