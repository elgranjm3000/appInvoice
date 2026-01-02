import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonSpinner,
  IonActionSheet,
  useIonRouter,
  useIonToast,
  useIonAlert,
} from '@ionic/react';
import { 
  printOutline, 
  shareOutline, 
  ellipsisVerticalOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  timeOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { useParams } from 'react-router-dom';
import { useInvoiceStore } from '../../store';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useIonRouter();
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();
  
  const { selectedInvoice, getInvoice, updateStatus, deleteInvoice } = useInvoiceStore();
  
  const [isLoading, setIsLoading] = useState(true);
  const [showActionSheet, setShowActionSheet] = useState(false);

  useEffect(() => {
    loadInvoice();
  }, [id]);

  const loadInvoice = async () => {
    setIsLoading(true);
    await getInvoice(id);
    setIsLoading(false);
  };

  const handleStatusChange = async (status: 'paid' | 'cancelled' | 'pending') => {
    try {
      await updateStatus(id, status);
      present({
        message: `Factura marcada como ${status === 'paid' ? 'pagada' : status === 'cancelled' ? 'cancelada' : 'pendiente'}`,
        duration: 2000,
        color: 'success',
      });
      loadInvoice();
    } catch (error) {
      present({
        message: 'Error al actualizar el estado',
        duration: 2000,
        color: 'danger',
      });
    }
  };

  const handleDelete = () => {
    presentAlert({
      header: 'Eliminar Factura',
      message: '¿Estás seguro de que deseas eliminar esta factura?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            try {
              await deleteInvoice(id);
              present({ message: 'Factura eliminada', duration: 2000, color: 'success' });
              router.goBack();
            } catch (error) {
              present({ message: 'Error al eliminar', duration: 2000, color: 'danger' });
            }
          },
        },
      ],
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), "d 'de' MMMM, yyyy", { locale: es });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'paid': return { label: 'Pagada', color: '#10B981', bg: '#DCFCE7', icon: checkmarkCircleOutline };
      case 'pending': return { label: 'Pendiente', color: '#F59E0B', bg: '#FEF3C7', icon: timeOutline };
      case 'cancelled': return { label: 'Cancelada', color: '#64748B', bg: '#F1F5F9', icon: closeCircleOutline };
      default: return { label: 'Borrador', color: '#6366F1', bg: '#E0E7FF', icon: documentTextOutline };
    }
  };

  if (isLoading) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <IonSpinner />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (!selectedInvoice) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start"><IonBackButton defaultHref="/tabs/invoices" /></IonButtons>
            <IonTitle>Factura no encontrada</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <div className="empty-state">
            <IonIcon icon={documentTextOutline} />
            <h3>Factura no encontrada</h3>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const statusConfig = getStatusConfig(selectedInvoice.status);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/tabs/invoices" text="" /></IonButtons>
          <IonTitle>#{selectedInvoice.invoiceNumber}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => setShowActionSheet(true)}>
              <IonIcon icon={ellipsisVerticalOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {/* Status Banner */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          padding: '12px', background: statusConfig.bg, color: statusConfig.color, fontWeight: 600,
        }}>
          <IonIcon icon={statusConfig.icon} />
          {statusConfig.label}
        </div>

        <div style={{ padding: '20px' }}>
          {/* Client */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>CLIENTE</p>
            <h3 style={{ margin: 0, fontWeight: 600, fontSize: '18px' }}>{selectedInvoice.clientName}</h3>
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: 'white', borderRadius: '12px', padding: '12px', border: '1px solid var(--border-color)' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>EMISIÓN</p>
              <p style={{ margin: 0, fontWeight: 500 }}>{formatDate(selectedInvoice.issueDate)}</p>
            </div>
            <div style={{ background: 'white', borderRadius: '12px', padding: '12px', border: '1px solid var(--border-color)' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>VENCIMIENTO</p>
              <p style={{ margin: 0, fontWeight: 500 }}>{formatDate(selectedInvoice.dueDate)}</p>
            </div>
          </div>

          {/* Items */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>PRODUCTOS ({selectedInvoice.items.length})</p>
            {selectedInvoice.items.map((item, index) => (
              <div key={item.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0',
                borderBottom: index < selectedInvoice.items.length - 1 ? '1px solid var(--border-color)' : 'none',
              }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 500 }}>{item.productName}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                    {item.quantity} x {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <p style={{ margin: 0, fontWeight: 600 }}>{formatCurrency(item.total)}</p>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="invoice-summary">
            <div className="row">
              <span className="label">Subtotal</span>
              <span className="value">{formatCurrency(selectedInvoice.subtotal)}</span>
            </div>
            <div className="row">
              <span className="label">Impuestos ({selectedInvoice.taxRate}%)</span>
              <span className="value">{formatCurrency(selectedInvoice.taxAmount)}</span>
            </div>
            {selectedInvoice.discount > 0 && (
              <div className="row">
                <span className="label">Descuento</span>
                <span className="value discount">-{formatCurrency(selectedInvoice.discount)}</span>
              </div>
            )}
            <div className="row total">
              <span className="label">Total</span>
              <span className="value">{formatCurrency(selectedInvoice.total)}</span>
            </div>
          </div>

          {selectedInvoice.notes && (
            <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '16px', marginTop: '16px' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>NOTAS</p>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{selectedInvoice.notes}</p>
            </div>
          )}
        </div>

        {selectedInvoice.status === 'pending' && (
          <div style={{ padding: '0 16px 16px' }}>
            <IonButton expand="block" onClick={() => handleStatusChange('paid')}>
              <IonIcon slot="start" icon={checkmarkCircleOutline} />
              Marcar como Pagada
            </IonButton>
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', padding: '0 16px 32px' }}>
          <IonButton expand="block" fill="outline" style={{ flex: 1 }}>
            <IonIcon slot="start" icon={printOutline} />
            Imprimir
          </IonButton>
          <IonButton expand="block" fill="outline" style={{ flex: 1 }}>
            <IonIcon slot="start" icon={shareOutline} />
            Compartir
          </IonButton>
        </div>

        <IonActionSheet
          isOpen={showActionSheet}
          onDidDismiss={() => setShowActionSheet(false)}
          buttons={[
            ...(selectedInvoice.status !== 'paid' ? [{ text: 'Marcar como Pagada', icon: checkmarkCircleOutline, handler: () => handleStatusChange('paid') }] : []),
            ...(selectedInvoice.status !== 'cancelled' ? [{ text: 'Cancelar Factura', icon: closeCircleOutline, handler: () => handleStatusChange('cancelled') }] : []),
            { text: 'Eliminar Factura', role: 'destructive', handler: handleDelete },
            { text: 'Cerrar', role: 'cancel' },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default InvoiceDetailPage;