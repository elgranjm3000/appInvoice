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
  IonButtons,
  IonSkeletonText,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  useIonRouter,
} from '@ionic/react';
import {
  filterOutline,
  addOutline,
  personAddOutline,
  mailOutline,
  callOutline,
  businessOutline,
  chevronForwardOutline,
} from 'ionicons/icons';
import { useClientStore } from '../../store';

const ClientsPage: React.FC = () => {
  const router = useIonRouter();
  const { clients, isLoading, fetchClients, setFilters } = useClientStore();
  const [segment, setSegment] = useState<'all' | 'individual' | 'company'>('all');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchClients();
  }, []);

  const handleRefresh = async (event: CustomEvent) => {
    await fetchClients();
    (event.detail as any).complete();
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setFilters({ search: value });
  };

  const handleSegmentChange = (value: string) => {
    const type = value as 'all' | 'individual' | 'company';
    setSegment(type);
    setFilters({ type: type === 'all' ? 'all' : type });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const filteredClients = clients.filter(client => {
    if (segment === 'individual' && client.type !== 'individual') return false;
    if (segment === 'company' && client.type !== 'company') return false;
    return true;
  });

  const handleNewClient = () => {
    router.push('/client/new');
  };

  const handleEditClient = (clientId: string) => {
    router.push(`/client/${clientId}`);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Clientes</IonTitle>
          <IonButtons slot="end">
            <IonButton>
              <IonIcon icon={filterOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* Search */}
        <div style={{ padding: '16px 16px 8px' }}>
          <IonSearchbar
            placeholder="Buscar nombre, email, teléfono..."
            debounce={300}
            value={searchText}
            onIonInput={(e) => handleSearch(e.detail.value || '')}
            style={{ padding: 0 }}
          />
        </div>

        {/* Segment Filter */}
        <div style={{ padding: '0 16px 8px' }}>
          <IonSegment value={segment} onIonChange={(e) => handleSegmentChange(e.detail.value as string)}>
            <IonSegmentButton value="all">
              <IonLabel>Todos</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="individual">
              <IonLabel>Individuales</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="company">
              <IonLabel>Empresas</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </div>

        {/* Stats */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          padding: '8px 16px',
          fontSize: '13px',
          color: 'var(--text-muted)'
        }}>
          <span>LISTA DE CLIENTES ({filteredClients.length})</span>
        </div>

        {/* Client List */}
        {isLoading ? (
          <div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="client-card">
                <IonSkeletonText animated style={{ width: '48px', height: '48px', borderRadius: '50%' }} />
                <div className="info" style={{ marginLeft: '16px', flex: 1 }}>
                  <IonSkeletonText animated style={{ width: '60%', height: '18px' }} />
                  <IonSkeletonText animated style={{ width: '40%', height: '14px', marginTop: '4px' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filteredClients.length > 0 ? (
          <div>
            {filteredClients.map((client) => (
              <div 
                key={client.id} 
                className="client-card" 
                onClick={() => handleEditClient(client.id)}
              >
                <div className={`client-avatar ${client.type === 'company' ? 'company' : ''} ${!client.isActive ? 'inactive' : ''}`}>
                  {client.type === 'company' ? (
                    <IonIcon icon={businessOutline} style={{ fontSize: '20px' }} />
                  ) : (
                    getInitials(client.name)
                  )}
                </div>
                <div className="info">
                  <p className="name" style={{ opacity: client.isActive ? 1 : 0.6 }}>
                    {client.name}
                    {!client.isActive && (
                      <span style={{ 
                        marginLeft: '8px', 
                        fontSize: '11px', 
                        background: '#F1F5F9', 
                        color: 'var(--text-muted)', 
                        padding: '2px 8px', 
                        borderRadius: '4px' 
                      }}>
                        Inactivo
                      </span>
                    )}
                    {client.type === 'company' && (
                      <span style={{ 
                        marginLeft: '8px', 
                        fontSize: '11px', 
                        background: '#DBEAFE', 
                        color: '#1D4ED8', 
                        padding: '2px 8px', 
                        borderRadius: '4px' 
                      }}>
                        EMPRESA
                      </span>
                    )}
                  </p>
                  <p className="location">{client.city || 'Sin ubicación'}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
                    {client.email && (
                      <span className="contact-badge">
                        <IonIcon icon={mailOutline} style={{ fontSize: '12px' }} />
                        {client.email}
                      </span>
                    )}
                    {client.phone && (
                      <span className="contact-badge">
                        <IonIcon icon={callOutline} style={{ fontSize: '12px' }} />
                        {client.phone}
                      </span>
                    )}
                  </div>
                </div>
                <IonIcon icon={chevronForwardOutline} style={{ color: 'var(--text-muted)' }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <IonIcon icon={personAddOutline} />
            <h3>No hay clientes</h3>
            <p>Agrega tu primer cliente para comenzar a facturar</p>
            <IonButton onClick={handleNewClient} style={{ marginTop: '16px' }}>
              <IonIcon slot="start" icon={addOutline} />
              Agregar Cliente
            </IonButton>
          </div>
        )}

        <div style={{ height: '100px' }} />

        {/* FAB Button */}
        <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: '70px' }}>
          <IonFabButton onClick={handleNewClient}>
            <IonIcon icon={addOutline} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default ClientsPage;