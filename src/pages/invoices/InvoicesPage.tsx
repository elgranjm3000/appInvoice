import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonSearchbar,
  IonIcon,
  IonFab,
  IonFabButton,
  IonButton,
  IonSkeletonText,
  IonRefresher,
  IonRefresherContent,
  useIonRouter,
} from '@ionic/react';
import {
  addOutline,
  documentTextOutline,
  filterOutline,
} from 'ionicons/icons';
import { useInvoiceStore } from '../../store';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const InvoicesPage: React.FC = () => {
  const router = useIonRouter();
  const { invoices, filters, isLoading, fetchInvoices, setFilters } = useInvoiceStore();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleRefresh = async (event: CustomEvent) => {
    await fetchInvoices();
    event.detail.complete();
  };

  const handleStatusFilter = (status: string) => {
    setStatusFilter(status);
    setFilters({ status: status as any });
  };

  const handleSearch = (value: string) => {
    setFilters({ search: value });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), 'd MMM yyyy', { locale: es });
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'paid': return 'Pagado';
      case 'cancelled': return 'Cancelado';
      case 'draft': return 'Borrador';
      default: return status;
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Facturas</IonTitle>
          <IonButton slot="end" fill="clear">
            <IonIcon icon={filterOutline} />
          </IonButton>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* Search */}
        <div style={{ padding: '16px 16px 8px' }}>
          <IonSearchbar
            placeholder="Buscar factura, cliente..."
            debounce={300}
            onIonInput={(e) => handleSearch(e.detail.value || '')}
            style={{ padding: 0 }}
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="filter-pills">
          <button
            className={`filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('all')}
          >
            Todas
          </button>
          <button
            className={`filter-pill ${statusFilter === 'pending' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('pending')}
          >
            Pendientes
          </button>
          <button
            className={`filter-pill ${statusFilter === 'paid' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('paid')}
          >
            Pagadas
          </button>
          <button
            className={`filter-pill ${statusFilter === 'cancelled' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('cancelled')}
          >
            Canceladas
          </button>
        </div>

        {/* Invoice List */}
        {isLoading ? (
          <div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="invoice-card">
                <IonSkeletonText animated style={{ width: '44px', height: '44px', borderRadius: '12px' }} />
                <div className="info" style={{ marginLeft: '16px', flex: 1 }}>
                  <IonSkeletonText animated style={{ width: '60%', height: '18px' }} />
                  <IonSkeletonText animated style={{ width: '40%', height: '14px', marginTop: '4px' }} />
                </div>
                <div style={{ textAlign: 'right' }}>
                  <IonSkeletonText animated style={{ width: '70px', height: '18px' }} />
                  <IonSkeletonText animated style={{ width: '60px', height: '24px', marginTop: '4px' }} />
                </div>
              </div>
            ))}
          </div>
        ) : invoices.length > 0 ? (
          <div>
            {invoices.map((invoice) => (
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
                    {getStatusLabel(invoice.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <IonIcon icon={documentTextOutline} />
            <h3>No hay facturas</h3>
            <p>Crea tu primera factura para empezar a registrar tus ventas</p>
            <IonButton onClick={() => router.push('/invoices/new')} style={{ marginTop: '16px' }}>
              <IonIcon slot="start" icon={addOutline} />
              Nueva Factura
            </IonButton>
          </div>
        )}

        <div style={{ height: '100px' }} />

        {/* FAB Button */}
        <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: '70px' }}>
          <IonFabButton onClick={() => router.push('/invoices/new')}>
            <IonIcon icon={addOutline} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default InvoicesPage;
