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
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonToggle,
  IonItem,
  useIonRouter,
  useIonToast,
  useIonAlert,
} from '@ionic/react';
import { 
  trashOutline, 
  saveOutline, 
  personOutline,
  mailOutline,
  callOutline,
  locationOutline,
  businessOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { useParams } from 'react-router-dom';
import { useClientStore } from '../../store';
import { ClientForm } from '../../types';

const ClientDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useIonRouter();
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();
  
  const { selectedClient, getClient, createClient, updateClient, deleteClient } = useClientStore();
  
  const isNew = id === 'new';
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState<ClientForm>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    type: 'individual',
    taxId: '',
  });
  
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isNew && id) {
      loadClient();
    }
  }, [id]);

  const loadClient = async () => {
    setIsLoading(true);
    const client = await getClient(id);
    if (client) {
      setFormData({
        name: client.name,
        email: client.email,
        phone: client.phone || '',
        address: client.address || '',
        city: client.city || '',
        type: client.type,
        taxId: client.taxId || '',
      });
      setIsActive(client.isActive);
    }
    setIsLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email) {
      present({
        message: 'Nombre y email son requeridos',
        duration: 2000,
        color: 'warning',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      present({
        message: 'El email no es válido',
        duration: 2000,
        color: 'warning',
      });
      return;
    }

    setIsSaving(true);
    try {
      if (isNew) {
        await createClient(formData);
        present({
          message: 'Cliente creado exitosamente',
          duration: 2000,
          color: 'success',
        });
      } else {
        await updateClient(id, { ...formData, isActive } as any);
        present({
          message: 'Cliente actualizado exitosamente',
          duration: 2000,
          color: 'success',
        });
      }
      router.goBack();
    } catch (error) {
      present({
        message: 'Error al guardar el cliente',
        duration: 2000,
        color: 'danger',
      });
    }
    setIsSaving(false);
  };

  const handleDelete = () => {
    presentAlert({
      header: 'Eliminar Cliente',
      message: '¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            try {
              await deleteClient(id);
              present({
                message: 'Cliente eliminado',
                duration: 2000,
                color: 'success',
              });
              router.goBack();
            } catch (error) {
              present({
                message: 'Error al eliminar el cliente',
                duration: 2000,
                color: 'danger',
              });
            }
          },
        },
      ],
    });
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

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/clients" text="" />
          </IonButtons>
          <IonTitle>{isNew ? 'Nuevo Cliente' : 'Editar Cliente'}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {/* Avatar Header */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          padding: '24px',
          background: 'linear-gradient(180deg, #EFF6FF 0%, var(--ion-background-color) 100%)'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: formData.type === 'company' ? '#F97316' : 'var(--ion-color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '28px',
            fontWeight: 600,
            marginBottom: '12px',
          }}>
            {formData.type === 'company' ? (
              <IonIcon icon={businessOutline} style={{ fontSize: '36px' }} />
            ) : (
              formData.name ? formData.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'NC'
            )}
          </div>
          <h2 style={{ margin: 0, fontWeight: 600 }}>{formData.name || 'Nuevo Cliente'}</h2>
          {formData.email && (
            <p style={{ margin: '4px 0 0', color: 'var(--text-muted)' }}>{formData.email}</p>
          )}
        </div>

        {/* Form */}
        <div style={{ padding: '16px' }}>
          {/* Client Type */}
          <div className="form-group">
            <label>Tipo de Cliente</label>
            <IonSegment 
              value={formData.type} 
              onIonChange={(e) => setFormData({ ...formData, type: e.detail.value as 'individual' | 'company' })}
              style={{ marginTop: '8px' }}
            >
              <IonSegmentButton value="individual">
                <IonIcon icon={personOutline} />
                <IonLabel>Individual</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="company">
                <IonIcon icon={businessOutline} />
                <IonLabel>Empresa</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          {/* Name */}
          <div className="form-group">
            <label>{formData.type === 'company' ? 'Nombre de la Empresa *' : 'Nombre Completo *'}</label>
            <div className="form-input-icon">
              <IonIcon icon={personOutline} />
              <input
                type="text"
                className="form-input"
                placeholder={formData.type === 'company' ? 'Ej. Construcciones ABC' : 'Ej. Juan Pérez'}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label>Correo Electrónico *</label>
            <div className="form-input-icon">
              <IonIcon icon={mailOutline} />
              <input
                type="email"
                className="form-input"
                placeholder="cliente@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          {/* Phone */}
          <div className="form-group">
            <label>Teléfono</label>
            <div className="form-input-icon">
              <IonIcon icon={callOutline} />
              <input
                type="tel"
                className="form-input"
                placeholder="+34 612 345 678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          {/* City */}
          <div className="form-group">
            <label>Ciudad</label>
            <div className="form-input-icon">
              <IonIcon icon={locationOutline} />
              <input
                type="text"
                className="form-input"
                placeholder="Ciudad, País"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          {/* Address */}
          <div className="form-group">
            <label>Dirección</label>
            <textarea
              className="form-input"
              placeholder="Dirección completa"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              rows={2}
              style={{ resize: 'none' }}
            />
          </div>

          {/* Tax ID (only for companies) */}
          {formData.type === 'company' && (
            <div className="form-group">
              <label>NIF/CIF/RIF</label>
              <div className="form-input-icon">
                <IonIcon icon={documentTextOutline} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="J-12345678-9"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  style={{ paddingLeft: '44px' }}
                />
              </div>
            </div>
          )}

          {/* Active Status (only for editing) */}
          {!isNew && (
            <IonItem lines="none" style={{ 
              '--background': 'var(--ion-background-color)',
              marginTop: '16px',
              borderRadius: '12px',
              border: '1px solid var(--border-color)'
            }}>
              <IonLabel>
                <h2>Cliente Activo</h2>
                <p>Los clientes inactivos no aparecen en la selección de facturas</p>
              </IonLabel>
              <IonToggle 
                checked={isActive}
                onIonChange={(e) => setIsActive(e.detail.checked)}
              />
            </IonItem>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="bottom-actions">
          <IonButton
            expand="block"
            onClick={handleSubmit}
            disabled={isSaving}
          >
            {isSaving ? <IonSpinner name="crescent" /> : (
              <>
                <IonIcon slot="start" icon={saveOutline} />
                {isNew ? 'Crear Cliente' : 'Guardar Cambios'}
              </>
            )}
          </IonButton>
        </div>

        {!isNew && (
          <div style={{ padding: '0 16px 32px' }}>
            <IonButton
              expand="block"
              fill="outline"
              color="danger"
              onClick={handleDelete}
            >
              <IonIcon slot="start" icon={trashOutline} />
              Eliminar Cliente
            </IonButton>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default ClientDetailPage;