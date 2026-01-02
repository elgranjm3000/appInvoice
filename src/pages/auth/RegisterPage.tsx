import React, { useState } from 'react';
import {
  IonContent,
  IonPage,
  IonButton,
  IonIcon,
  IonSpinner,
  IonCheckbox,
  useIonRouter,
  useIonToast,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
} from '@ionic/react';
import {
  cubeOutline,
  eyeOutline,
  eyeOffOutline,
  personOutline,
  mailOutline,
  lockClosedOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { useAuthStore } from '../../store';

const RegisterPage: React.FC = () => {
  const router = useIonRouter();
  const [present] = useIonToast();
  const { register, isLoading, error, clearError } = useAuthStore();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      present({
        message: 'Por favor completa todos los campos',
        duration: 2000,
        color: 'warning',
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      present({
        message: 'Las contraseñas no coinciden',
        duration: 2000,
        color: 'warning',
      });
      return;
    }

    if (!formData.acceptTerms) {
      present({
        message: 'Debes aceptar los términos y condiciones',
        duration: 2000,
        color: 'warning',
      });
      return;
    }

    try {
      await register(formData);
      router.push('/tabs/home', 'root', 'replace');
    } catch (err) {
      present({
        message: error || 'Error al crear la cuenta',
        duration: 3000,
        color: 'danger',
      });
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/login" text="" />
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <div style={{ padding: 'var(--spacing-lg)' }}>
          <div className="login-logo" style={{ margin: '0 0 var(--spacing-lg) 0' }}>
            <IonIcon icon={cubeOutline} />
          </div>

          <h1 className="login-title" style={{ textAlign: 'left' }}>Crear Cuenta</h1>
          <p className="login-subtitle" style={{ textAlign: 'left' }}>
            Regístrate para gestionar tu facturación e inventario desde cualquier lugar.
          </p>

          <form className="login-form" onSubmit={handleSubmit} style={{ maxWidth: 'none' }}>
            <div className="form-group">
              <label>Nombre Completo</label>
              <div className="form-input-icon">
                <IonIcon icon={personOutline} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej. Juan Pérez"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  style={{ paddingLeft: '44px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Correo electrónico</label>
              <div className="form-input-icon">
                <IonIcon icon={mailOutline} />
                <input
                  type="email"
                  className="form-input"
                  placeholder="hola@ejemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ paddingLeft: '44px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Contraseña</label>
              <div className="form-input-icon">
                <IonIcon icon={lockClosedOutline} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  style={{ paddingLeft: '44px', paddingRight: '44px' }}
                />
                <IonIcon
                  icon={showPassword ? eyeOffOutline : eyeOutline}
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                  }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Confirmar contraseña</label>
              <div className="form-input-icon">
                <IonIcon icon={shieldCheckmarkOutline} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  style={{ paddingLeft: '44px', paddingRight: '44px' }}
                />
                <IonIcon
                  icon={showConfirmPassword ? eyeOffOutline : eyeOutline}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <IonCheckbox
                checked={formData.acceptTerms}
                onIonChange={(e) => setFormData({ ...formData, acceptTerms: e.detail.checked })}
              />
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Acepto los <a href="#" style={{ color: 'var(--ion-color-primary)' }}>Términos y Condiciones</a>
              </span>
            </div>

            <IonButton
              expand="block"
              type="submit"
              disabled={isLoading}
              style={{ height: '52px' }}
            >
              {isLoading ? <IonSpinner name="crescent" /> : 'Crear cuenta'}
            </IonButton>
          </form>

          <p className="login-footer">
            ¿Ya tienes una cuenta? <a href="/login">Inicia sesión</a>
          </p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default RegisterPage;
