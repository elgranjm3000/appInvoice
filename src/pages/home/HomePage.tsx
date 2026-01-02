import React, { useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonIcon,
  IonAvatar,
  IonButton,
  IonSkeletonText,
  useIonRouter,
} from '@ionic/react';
import {
  notificationsOutline,
  addOutline,
  scanOutline,
  cubeOutline,
  trendingUpOutline,
  trendingDownOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { useDashboardStore, useAuthStore } from '../../store';
import { getStockStatus, getStockStatusLabel } from '../../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const HomePage: React.FC = () => {
  const router = useIonRouter();
  const { user } = useAuthStore();
  const { stats, lowStockProducts, recentInvoices, isLoading, fetchDashboardData } = useDashboardStore();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    return format(date, 'd MMM', { locale: es });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <div slot="start" style={{ paddingLeft: '16px' }}>
            <IonAvatar style={{ width: '40px', height: '40px' }}>
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=2563EB&color=fff`} 
                alt="Avatar" 
              />
            </IonAvatar>
          </div>
          <IonTitle>Panel de Control</IonTitle>
          <IonButton slot="end" fill="clear">
            <IonIcon icon={notificationsOutline} />
          </IonButton>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        {/* Sales Card */}
        <div className="sales-card">
          <p className="label">Ventas de este mes</p>
          {isLoading ? (
            <IonSkeletonText animated style={{ width: '60%', height: '40px' }} />
          ) : (
            <p className="amount">{formatCurrency(stats.totalSales)}</p>
          )}
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
            <div>
              <p style={{ fontSize: '12px', opacity: 0.8 }}>Tendencia</p>
              <p style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                <IonIcon icon={stats.salesTrend >= 0 ? trendingUpOutline : trendingDownOutline} />
                {stats.salesTrend >= 0 ? '+' : ''}{stats.salesTrend}% vs mes anterior
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '12px', opacity: 0.8 }}>Objetivo</p>
              <p style={{ fontWeight: 600 }}>{stats.salesGoalPercentage}%</p>
            </div>
          </div>

          <IonButton 
            expand="block" 
            fill="outline" 
            style={{ 
              marginTop: '16px',
              '--color': 'white',
              '--border-color': 'rgba(255,255,255,0.5)',
            }}
          >
            Ver reporte detallado
          </IonButton>
        </div>

        {/* Quick Actions */}
        <div className="section-header">
          <h2>Acciones Rápidas</h2>
        </div>
        <div className="quick-actions">
          <div className="quick-action active" onClick={() => router.push('/invoice/new')}>
            <IonIcon icon={addOutline} />
            <span>Nueva Factura</span>
          </div>
          <div className="quick-action">
            <IonIcon icon={scanOutline} />
            <span>Escanear</span>
          </div>
          <div className="quick-action" onClick={() => router.push('/product/new')}>
            <IonIcon icon={cubeOutline} />
            <span>Producto</span>
          </div>
        </div>

        {/* Low Stock Section */}
        <div className="section-header">
          <h2>Stock Bajo</h2>
          <a onClick={() => router.push('/tabs/inventory')}>Ver todo</a>
        </div>
        
        {isLoading ? (
          <div className="horizontal-scroll">
            {[1, 2, 3].map((i) => (
              <div key={i} className="low-stock-card" style={{ minWidth: '160px' }}>
                <IonSkeletonText animated style={{ width: '100%', height: '100px' }} />
                <div className="content">
                  <IonSkeletonText animated style={{ width: '80%' }} />
                  <IonSkeletonText animated style={{ width: '60%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : lowStockProducts.length > 0 ? (
          <div className="horizontal-scroll">
            {lowStockProducts.map((product) => {
              const status = getStockStatus(product);
              return (
                <div 
                  key={product.id} 
                  className="low-stock-card"
                  onClick={() => router.push(`/product/${product.id}`)}
                >
                  {status === 'critical' && (
                    <span className="badge-critical">Crítico</span>
                  )}
                  <img 
                    src={product.imageUrl || 'https://via.placeholder.com/160x100?text=Sin+imagen'} 
                    alt={product.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/160x100?text=Sin+imagen';
                    }}
                  />
                  <div className="content">
                    <p className="name">{product.name}</p>
                    <p className="stock">{product.stock} unidades restantes</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No hay productos con stock bajo
          </div>
        )}

        {/* Recent Invoices */}
        <div className="section-header">
          <h2>Facturas Recientes</h2>
          <a onClick={() => router.push('/tabs/invoices')}>Ver todo</a>
        </div>

        {isLoading ? (
          <div style={{ padding: '0 16px' }}>
            {[1, 2].map((i) => (
              <div key={i} className="invoice-card">
                <IonSkeletonText animated style={{ width: '44px', height: '44px', borderRadius: '12px' }} />
                <div className="info" style={{ marginLeft: '16px' }}>
                  <IonSkeletonText animated style={{ width: '60%' }} />
                  <IonSkeletonText animated style={{ width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : recentInvoices.length > 0 ? (
          <div>
            {recentInvoices.map((invoice) => (
              <div 
                key={invoice.id} 
                className="invoice-card"
                onClick={() => router.push(`/invoice/${invoice.id}`)}
              >
                <div className="icon">
                  <IonIcon icon={documentTextOutline} />
                </div>
                <div className="info">
                  <p className="client-name">{invoice.clientName}</p>
                  <p className="meta">#{invoice.invoiceNumber} • {formatDate(invoice.issueDate)}</p>
                </div>
                <div className="amount-info">
                  <p className="amount">{formatCurrency(invoice.total)}</p>
                  <span className={`status-badge ${invoice.status}`}>
                    {invoice.status === 'pending' ? 'Pendiente' : 
                     invoice.status === 'paid' ? 'Pagado' : 
                     invoice.status === 'cancelled' ? 'Cancelado' : 'Borrador'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No hay facturas recientes
          </div>
        )}

        <div style={{ height: '100px' }} /> {/* Spacer for tab bar */}
      </IonContent>
    </IonPage>
  );
};

export default HomePage;
