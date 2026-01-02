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
  IonSkeletonText,
  IonRefresher,
  IonRefresherContent,
  useIonRouter,
  IonButton,
  RefresherEventDetail,
} from '@ionic/react';
import {
  notificationsOutline,
  filterOutline,
  addOutline,
  chevronDownOutline,
  cubeOutline,
} from 'ionicons/icons';
import { useProductStore } from '../../store';
import { getStockStatus } from '../../types';

const InventoryPage: React.FC = () => {
  const router = useIonRouter();
  const { products, filters, isLoading, fetchProducts, setFilters } = useProductStore();
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    await fetchProducts();
    event.detail.complete();
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    if (filter === 'all') {
      setFilters({ stockStatus: 'all' });
    } else if (filter === 'low') {
      setFilters({ stockStatus: 'low' });
    }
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

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Inventario</IonTitle>
          <IonButton slot="end" fill="clear">
            <IonIcon icon={notificationsOutline} />
          </IonButton>
          <IonButton slot="end" fill="clear">
            <IonIcon icon={filterOutline} />
          </IonButton>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* Search Bar */}
        <div style={{ padding: '16px 16px 8px' }}>
          <IonSearchbar
            placeholder="Buscar producto, SKU..."
            debounce={300}
            onIonInput={(e) => handleSearch(e.detail.value || '')}
            style={{ padding: 0 }}
          />
        </div>

        {/* Filter Pills */}
        <div className="filter-pills">
          <button
            className={`filter-pill ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => handleFilterChange('all')}
          >
            Todos
          </button>
          <button
            className={`filter-pill ${activeFilter === 'low' ? 'active' : ''}`}
            onClick={() => handleFilterChange('low')}
          >
            Bajo Stock
            <IonIcon icon={chevronDownOutline} />
          </button>
          <button className="filter-pill">
            Categoría
            <IonIcon icon={chevronDownOutline} />
          </button>
          <button className="filter-pill">
            Precio
            <IonIcon icon={chevronDownOutline} />
          </button>
        </div>

        {/* Product List */}
        {isLoading ? (
          <div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="product-card">
                <IonSkeletonText animated style={{ width: '60px', height: '60px', borderRadius: '12px' }} />
                <div className="info" style={{ marginLeft: '16px', flex: 1 }}>
                  <IonSkeletonText animated style={{ width: '70%', height: '20px' }} />
                  <IonSkeletonText animated style={{ width: '40%', height: '14px', marginTop: '4px' }} />
                </div>
                <div style={{ textAlign: 'right' }}>
                  <IonSkeletonText animated style={{ width: '60px', height: '20px' }} />
                  <IonSkeletonText animated style={{ width: '80px', height: '24px', marginTop: '4px' }} />
                </div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div>
            {products.map((product) => {
              const status = getStockStatus(product);
              
              return (
                <div
                  key={product.id}
                  className="product-card"
                  onClick={() => router.push(`/product/${product.id}`)}
                >
                  <img
                    src={product.imageUrl || 'https://via.placeholder.com/60?text=...'}
                    alt={product.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/60?text=...';
                    }}
                  />
                  <div className="info">
                    <p className="name">{product.name}</p>
                    <p className="category">{product.category}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p className="price">{formatCurrency(product.price)}</p>
                    <span className={`stock-badge ${status}`}>
                      <span 
                        style={{ 
                          width: '6px', 
                          height: '6px', 
                          borderRadius: '50%', 
                          backgroundColor: 'currentColor',
                          display: 'inline-block',
                          marginRight: '6px'
                        }} 
                      />
                      Stock: {product.stock}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <IonIcon icon={cubeOutline} />
            <h3>No hay productos</h3>
            <p>Agrega tu primer producto para comenzar a gestionar tu inventario</p>
            <IonButton onClick={() => router.push('/product/new')} style={{ marginTop: '16px' }}>
              <IonIcon slot="start" icon={addOutline} />
              Agregar Producto
            </IonButton>
          </div>
        )}

        <div style={{ height: '100px' }} />

        {/* FAB Button */}
        <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: '70px' }}>
          <IonFabButton onClick={() => router.push('/product/new')}>
            <IonIcon icon={addOutline} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default InventoryPage;
