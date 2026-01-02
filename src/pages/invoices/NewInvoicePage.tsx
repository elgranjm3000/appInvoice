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
} from '@ionic/react';
import {
  trashOutline,
  addCircleOutline,
  closeOutline,
  removeOutline,
  addOutline,
  sendOutline,
  saveOutline,
  personOutline,
  chevronDownOutline,
  searchOutline,
} from 'ionicons/icons';
import { useClientStore, useProductStore, useInvoiceStore, useSettingsStore } from '../../store';
import { InvoiceItem, Product, Client } from '../../types';
import { format } from 'date-fns';
import { invoiceService } from '../../services';

const NewInvoicePage: React.FC = () => {
  const router = useIonRouter();
  const [present] = useIonToast();
  
  const { clients, fetchClients } = useClientStore();
  const { products, fetchProducts } = useProductStore();
  const { createInvoice } = useInvoiceStore();
  const { settings } = useSettingsStore();
  
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [notes, setNotes] = useState('');
  const [discount, setDiscount] = useState(0);
  const [issueDate, setIssueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
  const [isSaving, setIsSaving] = useState(false);
  
  // View state: 'invoice' | 'selectClient' | 'selectProduct'
  const [currentView, setCurrentView] = useState<'invoice' | 'selectClient' | 'selectProduct'>('invoice');
  const [clientSearch, setClientSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    fetchClients();
    fetchProducts();
  }, []);

  const taxRate = settings?.defaultTaxRate || 16;

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount - discount;
    return { subtotal, taxAmount, total };
  };

  const { subtotal, taxAmount, total } = calculateTotals();

  const addItem = (product: Product) => {
    const existingIndex = items.findIndex(i => i.productId === product.id);
    
    if (existingIndex >= 0) {
      const newItems = [...items];
      newItems[existingIndex].quantity += 1;
      newItems[existingIndex].total = newItems[existingIndex].quantity * newItems[existingIndex].unitPrice;
      setItems(newItems);
    } else {
      const newItem = invoiceService.createInvoiceItem(product, 1);
      setItems([...items, newItem]);
    }
    
    setCurrentView('invoice');
    setProductSearch('');
    present({ message: `${product.name} agregado`, duration: 1000, color: 'success' });
  };

  const selectClient = (client: Client) => {
    setSelectedClient(client);
    setCurrentView('invoice');
    setClientSearch('');
  };

  const updateItemQuantity = (index: number, delta: number) => {
    const newItems = [...items];
    const newQuantity = newItems[index].quantity + delta;
    
    if (newQuantity <= 0) {
      newItems.splice(index, 1);
    } else {
      const product = products.find(p => p.id === newItems[index].productId);
      if (product && newQuantity > product.stock) {
        present({
          message: `Stock insuficiente. Disponible: ${product.stock}`,
          duration: 2000,
          color: 'warning',
        });
        return;
      }
      newItems[index].quantity = newQuantity;
      newItems[index].total = newQuantity * newItems[index].unitPrice;
    }
    
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const handleSave = async (send: boolean = false) => {
    if (!selectedClient) {
      present({ message: 'Selecciona un cliente', duration: 2000, color: 'warning' });
      return;
    }
    
    if (items.length === 0) {
      present({ message: 'Agrega al menos un producto', duration: 2000, color: 'warning' });
      return;
    }

    setIsSaving(true);
    try {
      await createInvoice({
        clientId: selectedClient.id,
        items,
        taxRate,
        discount,
        notes,
        issueDate: new Date(issueDate).toISOString(),
        dueDate: new Date(dueDate).toISOString(),
      });
      
      present({
        message: send ? 'Factura enviada exitosamente' : 'Factura guardada',
        duration: 2000,
        color: 'success',
      });
      
      router.goBack();
    } catch (error) {
      present({
        message: 'Error al guardar la factura',
        duration: 2000,
        color: 'danger',
      });
    }
    setIsSaving(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const filteredClients = clients.filter(c =>
    c.isActive && (
      c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(clientSearch.toLowerCase())
    )
  );

  const filteredProducts = products.filter(p =>
    p.stock > 0 && (
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
    )
  );

  // ============ CLIENT SELECTION VIEW ============
  if (currentView === 'selectClient') {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonButton onClick={() => { setCurrentView('invoice'); setClientSearch(''); }}>
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonButtons>
            <IonTitle>Seleccionar Cliente</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div style={{ padding: '16px' }}>
            <div style={{ position: 'relative' }}>
              <IonIcon 
                icon={searchOutline} 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  zIndex: 1
                }} 
              />
              <input
                type="text"
                className="form-input"
                placeholder="Buscar cliente..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                style={{ paddingLeft: '44px' }}
                autoFocus
              />
            </div>
          </div>
          
          {filteredClients.length > 0 ? (
            <div>
              {filteredClients.map((client) => (
                <div
                  key={client.id}
                  className="client-card"
                  onClick={() => selectClient(client)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={`client-avatar ${client.type === 'company' ? 'company' : ''}`}>
                    {client.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="info">
                    <p className="name">{client.name}</p>
                    <p className="location">{client.email}</p>
                    {client.phone && <p className="location">{client.phone}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
              <p>No se encontraron clientes</p>
              <IonButton fill="outline" onClick={() => router.push('/client/new')}>
                Crear nuevo cliente
              </IonButton>
            </div>
          )}
        </IonContent>
      </IonPage>
    );
  }

  // ============ PRODUCT SELECTION VIEW ============
  if (currentView === 'selectProduct') {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonButton onClick={() => { setCurrentView('invoice'); setProductSearch(''); }}>
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonButtons>
            <IonTitle>Agregar Producto</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div style={{ padding: '16px' }}>
            <div style={{ position: 'relative' }}>
              <IonIcon 
                icon={searchOutline} 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  zIndex: 1
                }} 
              />
              <input
                type="text"
                className="form-input"
                placeholder="Buscar producto, SKU..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                style={{ paddingLeft: '44px' }}
                autoFocus
              />
            </div>
          </div>
          
          {filteredProducts.length > 0 ? (
            <div>
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="product-card"
                  onClick={() => addItem(product)}
                  style={{ cursor: 'pointer' }}
                >
                  <img
                    src={product.imageUrl || 'https://via.placeholder.com/60?text=...'}
                    alt={product.name}
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/60?text=...'; }}
                  />
                  <div className="info">
                    <p className="name">{product.name}</p>
                    <p className="category">{product.sku} • Stock: {product.stock}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p className="price">{formatCurrency(product.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
              <p>No se encontraron productos disponibles</p>
              <IonButton fill="outline" onClick={() => router.push('/product/new')}>
                Crear nuevo producto
              </IonButton>
            </div>
          )}
        </IonContent>
      </IonPage>
    );
  }

  // ============ MAIN INVOICE VIEW ============
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/invoices" text="" />
          </IonButtons>
          <IonTitle>Nueva Factura</IonTitle>
          <IonButtons slot="end">
            <IonButton fill="clear" color="danger" onClick={() => {
              setSelectedClient(null);
              setItems([]);
              setNotes('');
              setDiscount(0);
            }}>
              <IonIcon icon={trashOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {/* Client Section */}
        <div style={{ padding: '16px', background: 'white', margin: '16px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>CLIENTE</label>
          <div
            onClick={() => setCurrentView('selectClient')}
            style={{
              padding: '14px 16px',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              marginTop: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: selectedClient ? 'white' : '#FAFAFA',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {selectedClient ? (
                <>
                  <div className={`client-avatar ${selectedClient.type === 'company' ? 'company' : ''}`} style={{ width: '36px', height: '36px', fontSize: '14px' }}>
                    {selectedClient.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 500 }}>{selectedClient.name}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{selectedClient.email}</p>
                  </div>
                </>
              ) : (
                <>
                  <IonIcon icon={personOutline} style={{ color: 'var(--text-muted)', fontSize: '20px' }} />
                  <span style={{ color: 'var(--text-muted)' }}>Toca para seleccionar cliente</span>
                </>
              )}
            </div>
            <IonIcon icon={chevronDownOutline} style={{ color: 'var(--text-muted)' }} />
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>FECHA</label>
              <input
                type="date"
                className="form-input"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                style={{ marginTop: '8px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>VENCE</label>
              <input
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={{ marginTop: '8px' }}
              />
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div style={{ padding: '0 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontWeight: 600 }}>Productos ({items.length})</span>
            {items.length > 0 && (
              <button
                onClick={() => setItems([])}
                style={{ background: 'none', border: 'none', color: 'var(--ion-color-danger)', cursor: 'pointer', fontSize: '14px' }}
              >
                Limpiar todo
              </button>
            )}
          </div>

          {items.map((item, index) => {
            const product = products.find(p => p.id === item.productId);
            return (
              <div key={item.id} className="invoice-item">
                <img
                  src={product?.imageUrl || 'https://via.placeholder.com/48?text=...'}
                  alt={item.productName}
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48?text=...'; }}
                />
                <div className="info">
                  <p className="name">{item.productName}</p>
                  <p className="stock-label">Stock: {product?.stock || 0} un.</p>
                </div>
                <div className="quantity-control">
                  <button className="quantity-btn" onClick={() => updateItemQuantity(index, -1)}>
                    <IonIcon icon={removeOutline} />
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button 
                    className="quantity-btn" 
                    onClick={() => updateItemQuantity(index, 1)}
                    disabled={product && item.quantity >= product.stock}
                  >
                    <IonIcon icon={addOutline} />
                  </button>
                </div>
                <div className="price-info">
                  <p className="unit-price">x {formatCurrency(item.unitPrice)}</p>
                  <p className="total-price">{formatCurrency(item.total)}</p>
                </div>
                <button
                  onClick={() => removeItem(index)}
                  style={{ background: 'none', border: 'none', padding: '8px', cursor: 'pointer' }}
                >
                  <IonIcon icon={closeOutline} style={{ color: 'var(--ion-color-danger)' }} />
                </button>
              </div>
            );
          })}

          <button 
            className="add-product-btn" 
            onClick={() => setCurrentView('selectProduct')}
          >
            <IonIcon icon={addCircleOutline} />
            Agregar Producto
          </button>
        </div>

        {/* Notes */}
        <div style={{ padding: '16px' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '8px' }}>
            NOTAS
          </label>
          <textarea
            className="form-input"
            placeholder="Escribe notas internas o para el cliente..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            style={{ resize: 'none' }}
          />
        </div>

        {/* Summary */}
        <div className="invoice-summary">
          <div className="row">
            <span className="label">Subtotal</span>
            <span className="value">{formatCurrency(subtotal)}</span>
          </div>
          <div className="row">
            <span className="label">Impuestos ({taxRate}%)</span>
            <span className="value">{formatCurrency(taxAmount)}</span>
          </div>
          <div className="row">
            <span className="label">Descuento</span>
            <span className="value discount">-{formatCurrency(discount)}</span>
          </div>
          <div className="row total">
            <span className="label">Total</span>
            <span className="value">
              {formatCurrency(total)}
              <small style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '4px' }}>USD</small>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="bottom-actions" style={{ position: 'sticky', bottom: 0 }}>
          <IonButton expand="block" fill="outline" onClick={() => handleSave(false)} disabled={isSaving}>
            <IonIcon slot="start" icon={saveOutline} />
            Guardar
          </IonButton>
          <IonButton expand="block" onClick={() => handleSave(true)} disabled={isSaving}>
            {isSaving ? <IonSpinner name="crescent" /> : (
              <>
                <IonIcon slot="start" icon={sendOutline} />
                Enviar
              </>
            )}
          </IonButton>
        </div>

        <div style={{ height: '20px' }} />
      </IonContent>
    </IonPage>
  );
};

export default NewInvoicePage;