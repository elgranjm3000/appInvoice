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
  useIonRouter,
  useIonToast,
  useIonAlert,
} from '@ionic/react';
import { cameraOutline, trashOutline, saveOutline } from 'ionicons/icons';
import { useParams } from 'react-router-dom';
import { useProductStore } from '../../store';
import { ProductForm } from '../../types';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useIonRouter();
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();
  
  const { selectedProduct, getProduct, createProduct, updateProduct, deleteProduct } = useProductStore();
  
  const isNew = id === 'new';
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState<ProductForm>({
    name: '',
    sku: '',
    description: '',
    price: 0,
    stock: 0,
    minStock: 5,
    category: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (!isNew && id) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    setIsLoading(true);
    const product = await getProduct(id);
    if (product) {
      setFormData({
        name: product.name,
        sku: product.sku,
        description: product.description,
        price: product.price,
        stock: product.stock,
        minStock: product.minStock,
        category: product.category,
        imageUrl: product.imageUrl,
      });
    }
    setIsLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.sku || !formData.price) {
      present({
        message: 'Por favor completa los campos requeridos',
        duration: 2000,
        color: 'warning',
      });
      return;
    }

    setIsSaving(true);
    try {
      if (isNew) {
        await createProduct(formData);
        present({
          message: 'Producto creado exitosamente',
          duration: 2000,
          color: 'success',
        });
      } else {
        await updateProduct(id, formData);
        present({
          message: 'Producto actualizado exitosamente',
          duration: 2000,
          color: 'success',
        });
      }
      router.goBack();
    } catch (error) {
      present({
        message: 'Error al guardar el producto',
        duration: 2000,
        color: 'danger',
      });
    }
    setIsSaving(false);
  };

  const handleDelete = () => {
    presentAlert({
      header: 'Eliminar Producto',
      message: '¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            try {
              await deleteProduct(id);
              present({
                message: 'Producto eliminado',
                duration: 2000,
                color: 'success',
              });
              router.goBack();
            } catch (error) {
              present({
                message: 'Error al eliminar el producto',
                duration: 2000,
                color: 'danger',
              });
            }
          },
        },
      ],
    });
  };

  const handleStockChange = (delta: number) => {
    const newStock = Math.max(0, formData.stock + delta);
    setFormData({ ...formData, stock: newStock });
  };

  const status = formData.stock <= formData.minStock * 0.5 ? 'critical' : 
                 formData.stock <= formData.minStock ? 'low' : 'available';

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
            <IonBackButton defaultHref="/tabs/inventory" text="" />
          </IonButtons>
          <IonTitle>{isNew ? 'Nuevo Producto' : 'Detalles del Producto'}</IonTitle>
          {!isNew && (
            <IonButton slot="end" fill="clear" color="primary">
              Editar
            </IonButton>
          )}
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {/* Product Image */}
        <div className="product-image-container">
          <img
            src={formData.imageUrl || 'https://via.placeholder.com/400x280?text=Agregar+Imagen'}
            alt={formData.name || 'Producto'}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x280?text=Agregar+Imagen';
            }}
          />
          <div className="camera-btn">
            <IonIcon icon={cameraOutline} style={{ fontSize: '24px', color: 'var(--text-secondary)' }} />
          </div>
        </div>

        {/* Product Form */}
        <div className="product-detail-form">
          <div className="form-group">
            <label>NOMBRE DEL PRODUCTO</label>
            <input
              type="text"
              className="form-input"
              placeholder="Ej. Martillo Profesional Pro-X"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>SKU</label>
              <input
                type="text"
                className="form-input"
                placeholder="MRT-PRO-001"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>PRECIO</label>
              <div style={{ position: 'relative' }}>
                <span style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}>$</span>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0.00"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  style={{ paddingLeft: '32px' }}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>CATEGORÍA</label>
            <input
              type="text"
              className="form-input"
              placeholder="Ej. Ferretería"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ marginBottom: 0 }}>STOCK ACTUAL</label>
              <span className={`stock-badge ${status}`}>
                {status === 'critical' ? 'CRÍTICO' : status === 'low' ? 'BAJO' : 'OK'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                className="quantity-btn"
                onClick={() => handleStockChange(-1)}
                disabled={formData.stock <= 0}
              >
                −
              </button>
              <input
                type="number"
                className="form-input"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                style={{ 
                  textAlign: 'center', 
                  fontSize: '20px', 
                  fontWeight: 600,
                  maxWidth: '100px',
                  marginBottom: 0
                }}
              />
              <button
                className="quantity-btn"
                onClick={() => handleStockChange(1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>STOCK MÍNIMO</label>
            <input
              type="number"
              className="form-input"
              placeholder="5"
              value={formData.minStock || ''}
              onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 })}
            />
          </div>

          <div className="form-group">
            <label>DESCRIPCIÓN</label>
            <textarea
              className="form-input"
              placeholder="Describe el producto..."
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{ resize: 'none' }}
            />
          </div>

          <div className="form-group">
            <label>URL DE IMAGEN</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://ejemplo.com/imagen.jpg"
              value={formData.imageUrl || ''}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            />
          </div>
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
                {isNew ? 'Crear Producto' : 'Guardar Cambios'}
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
              Eliminar Producto
            </IonButton>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default ProductDetailPage;
