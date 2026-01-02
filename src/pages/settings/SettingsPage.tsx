import React, { useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonItem,
  IonLabel,
  IonIcon,
  IonToggle,
  IonButton,
  useIonRouter,
  useIonAlert,
  useIonToast,
} from '@ionic/react';
import {
  personOutline,
  businessOutline,
  notificationsOutline,
  moonOutline,
  languageOutline,
  cashOutline,
  documentTextOutline,
  cloudUploadOutline,
  helpCircleOutline,
  informationCircleOutline,
  logOutOutline,
  trashOutline,
} from 'ionicons/icons';
import { useAuthStore, useSettingsStore } from '../../store';
import { storageService } from '../../services';

const SettingsPage: React.FC = () => {
  const router = useIonRouter();
  const [presentAlert] = useIonAlert();
  const [present] = useIonToast();
  const { user, logout } = useAuthStore();
  const { settings, fetchSettings, updateSettings } = useSettingsStore();

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleLogout = () => {
    presentAlert({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que deseas cerrar sesión?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Cerrar Sesión',
          role: 'destructive',
          handler: async () => {
            await logout();
            router.push('/login', 'root', 'replace');
          },
        },
      ],
    });
  };

  const handleClearData = () => {
    presentAlert({
      header: 'Eliminar Datos',
      message: '¿Estás seguro de que deseas eliminar todos los datos de la aplicación? Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar Todo',
          role: 'destructive',
          handler: async () => {
            await storageService.clearAll();
            present({
              message: 'Todos los datos han sido eliminados',
              duration: 2000,
              color: 'success',
            });
            await logout();
            router.push('/login', 'root', 'replace');
          },
        },
      ],
    });
  };

  const SettingItem: React.FC<{
    icon: string;
    label: string;
    detail?: string;
    onClick?: () => void;
    toggle?: boolean;
    toggleValue?: boolean;
    onToggleChange?: (value: boolean) => void;
    color?: string;
  }> = ({ icon, label, detail, onClick, toggle, toggleValue, onToggleChange, color }) => (
    <IonItem 
      button={!toggle} 
      onClick={!toggle ? onClick : undefined}
      detail={!toggle}
      style={{
        '--background': 'white',
        '--border-radius': '12px',
        marginBottom: '8px',
        '--padding-start': '16px',
        '--padding-end': '16px',
        '--inner-padding-end': '0',
      }}
    >
      <IonIcon 
        icon={icon} 
        slot="start" 
        style={{ 
          color: color || 'var(--ion-color-primary)',
          fontSize: '22px'
        }} 
      />
      <IonLabel>
        <h2 style={{ fontWeight: 500, color: color }}>{label}</h2>
        {detail && <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{detail}</p>}
      </IonLabel>
      {toggle && (
        <IonToggle 
          checked={toggleValue} 
          onIonChange={(e) => onToggleChange?.(e.detail.checked)}
        />
      )}
    </IonItem>
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Ajustes</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {/* User Profile Card */}
        <div style={{
          padding: '24px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'var(--ion-color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '24px',
            fontWeight: 600,
          }}>
            {user?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
          </div>
          <div>
            <h2 style={{ margin: 0, fontWeight: 600, fontSize: '18px' }}>{user?.fullName || 'Usuario'}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '14px' }}>{user?.email || ''}</p>
          </div>
        </div>

        {/* Account Section */}
        <div style={{ padding: '0 16px' }}>
          <p style={{ 
            fontSize: '12px', 
            fontWeight: 600, 
            color: 'var(--text-muted)',
            marginBottom: '12px',
            paddingLeft: '4px'
          }}>
            CUENTA
          </p>
          
          <SettingItem 
            icon={personOutline}
            label="Perfil"
            detail="Editar información personal"
          />
          
          <SettingItem 
            icon={businessOutline}
            label="Empresa"
            detail={settings.companyName}
          />
          
          <SettingItem 
            icon={notificationsOutline}
            label="Notificaciones"
            toggle
            toggleValue={true}
          />
        </div>

        {/* Preferences Section */}
        <div style={{ padding: '24px 16px 0' }}>
          <p style={{ 
            fontSize: '12px', 
            fontWeight: 600, 
            color: 'var(--text-muted)',
            marginBottom: '12px',
            paddingLeft: '4px'
          }}>
            PREFERENCIAS
          </p>
          
          <SettingItem 
            icon={moonOutline}
            label="Modo Oscuro"
            toggle
            toggleValue={settings.theme === 'dark'}
            onToggleChange={(value) => updateSettings({ theme: value ? 'dark' : 'light' })}
          />
          
          <SettingItem 
            icon={languageOutline}
            label="Idioma"
            detail="Español"
          />
          
          <SettingItem 
            icon={cashOutline}
            label="Moneda"
            detail={`${settings.currencySymbol} ${settings.currency}`}
          />
          
          <SettingItem 
            icon={documentTextOutline}
            label="Impuesto Predeterminado"
            detail={`${settings.defaultTaxRate}%`}
          />
        </div>

        {/* Data Section */}
        <div style={{ padding: '24px 16px 0' }}>
          <p style={{ 
            fontSize: '12px', 
            fontWeight: 600, 
            color: 'var(--text-muted)',
            marginBottom: '12px',
            paddingLeft: '4px'
          }}>
            DATOS
          </p>
          
          <SettingItem 
            icon={cloudUploadOutline}
            label="Sincronización"
            detail="Configurar API REST"
          />
          
          <SettingItem 
            icon={trashOutline}
            label="Eliminar Todos los Datos"
            detail="Borrar toda la información almacenada"
            onClick={handleClearData}
            color="var(--ion-color-danger)"
          />
        </div>

        {/* Help Section */}
        <div style={{ padding: '24px 16px 0' }}>
          <p style={{ 
            fontSize: '12px', 
            fontWeight: 600, 
            color: 'var(--text-muted)',
            marginBottom: '12px',
            paddingLeft: '4px'
          }}>
            AYUDA
          </p>
          
          <SettingItem 
            icon={helpCircleOutline}
            label="Centro de Ayuda"
          />
          
          <SettingItem 
            icon={informationCircleOutline}
            label="Acerca de"
            detail="Versión 1.0.0"
          />
        </div>

        {/* Logout Button */}
        <div style={{ padding: '24px 16px 48px' }}>
          <IonButton 
            expand="block" 
            fill="outline" 
            color="danger"
            onClick={handleLogout}
          >
            <IonIcon slot="start" icon={logOutOutline} />
            Cerrar Sesión
          </IonButton>
        </div>

        <div style={{ height: '80px' }} />
      </IonContent>
    </IonPage>
  );
};

export default SettingsPage;
