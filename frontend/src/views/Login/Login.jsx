import React, { useState } from 'react';
import './Login.css';
import clinicaConfig from '../../config/clinicaConfig';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

export default function Login({ onNavigate, onLoginSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email, password);
      onLoginSuccess();
    } catch (requestError) {
      setError(requestError.message || 'No se pudo iniciar sesión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <header className="login-topbar">
        <button className="login-back-link" type="button" onClick={() => onNavigate('home')}>
          ← Volver al inicio
        </button>
        <div className="login-brand">
          <div className="login-brand-icon">
            {clinicaConfig.logo.tipo === 'icon' ? (
              <span>{clinicaConfig.logo.iconText}</span>
            ) : (
              <img src={clinicaConfig.logo.imageSrc} alt="" />
            )}
          </div>
          <span>{clinicaConfig.nombre}</span>
        </div>
      </header>

      <section className="login-content">
        <div className="login-card">
          <p className="login-eyebrow">Portal de pacientes</p>
          <h1>Iniciar sesión</h1>
          <p className="login-description">
            Ingresá tus credenciales para acceder a la gestión de tus turnos médicos.
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="login-email">Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="login-field">
              <label htmlFor="login-password">Contraseña</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Ingresá tu contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            {error && <p className="auth-feedback" role="alert">{error}</p>}
            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Ingresando…' : 'Ingresar'}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}
