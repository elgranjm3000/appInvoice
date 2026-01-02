import React, { useState } from 'react';
import {
  IonContent,
  IonPage,
  IonButton,
  IonIcon,
  IonSpinner,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { cubeOutline, eyeOutline, eyeOffOutline, personOutline, lockClosedOutline, arrowForwardOutline } from 'ionicons/icons';
import { useAuthStore } from '../../store';

const LoginPage: React.FC = () => {
  const router = useIonRouter();
  const [present] = useIonToast();
  const { login, clearError } = useAuthStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const performLogin = async (email: string, password: string) => {
    setIsSubmitting(true);
    clearError();

    try {
      const success = await login({ email, password });
      if (success) {
        router.push('/tabs/home', 'root', 'replace');
      } else {
        present({
          message: 'Credenciales incorrectas',
          duration: 3000,
          color: 'danger',
        });
      }
    } catch (err: any) {
      present({
        message: err?.message || 'Error al iniciar sesión',
        duration: 3000,
        color: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      present({
        message: 'Por favor completa todos los campos',
        duration: 2000,
        color: 'warning',
      });
      return;
    }

    await performLogin(formData.email, formData.password);
  };

  const handleDemoLogin = async () => {
    await performLogin('demo@inventario.app', 'demo123');
  };

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="login-container">
          <div className="login-logo">
            <IonIcon icon={cubeOutline} />
          </div>

          <h1 className="login-title">Iniciar Sesión</h1>
          <p className="login-subtitle">Gestión de facturación e inventario</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email o Usuario</label>
              <div className="form-input-icon">
                <IonIcon icon={personOutline} />
                <input
                  type="email"
                  className="form-input"
                  placeholder="ej. usuario@empresa.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ paddingLeft: '44px' }}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="form-group">
              <div className="form-row" style={{ marginBottom: '8px' }}>
                <label style={{ marginBottom: 0 }}>Contraseña</label>
                <a href="#" className="form-link">¿Olvidé mi contraseña?</a>
              </div>
              <div className="form-input-icon">
                <IonIcon icon={lockClosedOutline} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  style={{ paddingLeft: '44px', paddingRight: '44px' }}
                  disabled={isSubmitting}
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

            <IonButton
              expand="block"
              type="submit"
              disabled={isSubmitting}
              style={{ marginTop: '24px', height: '52px' }}
            >
              {isSubmitting ? <IonSpinner name="crescent" /> : 'Ingresar'}
              {!isSubmitting && <IonIcon slot="end" icon={arrowForwardOutline} />}
            </IonButton>

            <IonButton
              expand="block"
              fill="outline"
              onClick={handleDemoLogin}
              disabled={isSubmitting}
              style={{ marginTop: '12px' }}
            >
              {isSubmitting ? <IonSpinner name="crescent" /> : 'Probar con cuenta demo'}
            </IonButton>
          </form>

          <p className="login-footer">
            ¿No tienes una cuenta? <a href="/register">Crear cuenta</a>
          </p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;