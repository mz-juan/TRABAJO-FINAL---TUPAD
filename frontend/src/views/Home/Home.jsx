import React, { useState, useEffect } from 'react';
import './Home.css';
import clinicaConfig from '../../config/clinicaConfig';
import { getEspecialidades, getCoberturas } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar/Navbar';
import Button from '../../components/common/Button';

export default function Home({ onNavigate }) {
  const { isAuthenticated, register } = useAuth();

  // Estados de datos dinámicos (cargados desde API / MySQL)
  const [especialidades, setEspecialidades] = useState([]);
  const [coberturas, setCoberturas] = useState([]);
  const [loadingEspecialidades, setLoadingEspecialidades] = useState(true);
  const [loadingCoberturas, setLoadingCoberturas] = useState(true);
  const [errorEspecialidades, setErrorEspecialidades] = useState('');
  const [errorCoberturas, setErrorCoberturas] = useState('');

  // Modal de registro
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registration, setRegistration] = useState({
    nombre: '',
    apellido: '',
    dni: '',
    email: '',
    password: '',
    telefono: '',
    coberturaId: '',
    nroAfiliado: '',
  });

  // Carga dinámica de Especialidades y Coberturas desde el backend al montar el componente
  useEffect(() => {
    async function fetchData() {
      try {
        setLoadingEspecialidades(true);
        const dataEsp = await getEspecialidades();
        setEspecialidades(dataEsp);
      } catch (err) {
        setErrorEspecialidades(err.message);
      } finally {
        setLoadingEspecialidades(false);
      }

      try {
        setLoadingCoberturas(true);
        const dataCob = await getCoberturas();
        setCoberturas(dataCob);
      } catch (err) {
        setErrorCoberturas(err.message);
      } finally {
        setLoadingCoberturas(false);
      }
    }

    fetchData();
  }, []);

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setRegisterError('');
    setIsRegistering(true);
    try {
      const registrationData = {
        nombre: registration.nombre,
        apellido: registration.apellido,
        dni: registration.dni,
        email: registration.email,
        password: registration.password,
        ...(registration.telefono ? { telefono: registration.telefono } : {}),
        ...(registration.coberturaId ? { coberturaId: Number(registration.coberturaId) } : {}),
        ...(registration.nroAfiliado ? { nroAfiliado: registration.nroAfiliado } : {}),
      };
      await register(registrationData);
      setRegistration({
        nombre: '',
        apellido: '',
        dni: '',
        email: '',
        password: '',
        telefono: '',
        coberturaId: '',
        nroAfiliado: '',
      });
      setIsRegisterModalOpen(false);
    } catch (error) {
      setRegisterError(error.message || 'No se pudo crear la cuenta.');
    } finally {
      setIsRegistering(false);
    }
  };

  // Botón "Reservar Turno": si no está logueado, pide inicio de sesión
  const handleReservarClick = () => {
    if (!isAuthenticated) {
      if (onNavigate) onNavigate('login', 'reservar');
    } else {
      window.alert('La reserva de turnos todavía no está disponible.');
    }
  };

  // Botón "Consultar Mis Turnos": pide inicio de sesión y lleva a MisTurnos
  const handleConsultarTurnosClick = () => {
    if (!isAuthenticated) {
      if (onNavigate) onNavigate('login', 'mis-turnos');
    } else {
      if (onNavigate) {
        onNavigate('mis-turnos');
      }
    }
  };

  return (
    <div className="home-wrapper">
      {/* 1. Barra de Navegación (Navbar.jsx) */}
      <Navbar
        onNavigate={onNavigate}
        onOpenRegisterModal={() => {
          setRegisterError('');
          setIsRegisterModalOpen(true);
        }}
        onOpenActionModal={(action) => {
          if (action === 'mis-turnos') {
            handleConsultarTurnosClick();
          } else if (onNavigate) {
            onNavigate(action);
          }
        }}
      />

      <main className="main-content">
        {/* 2. Hero Section (Bloque Principal) */}
        <section id="inicio" className="hero-section">
          <div className="hero-container">
            <h1 className="hero-title">
              {clinicaConfig.hero.titulo}
            </h1>

            <p className="hero-subtitle">
              {clinicaConfig.hero.subtitulo}
            </p>

            <div className="hero-cta-group">
              <Button
                variant="primary"
                size="lg"
                onClick={handleReservarClick}
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                }
              >
                {clinicaConfig.hero.btnPrimary}
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={handleConsultarTurnosClick}
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                }
              >
                {clinicaConfig.hero.btnSecondary}
              </Button>
            </div>
          </div>
        </section>

        {/* 3. Sección: ¿Cómo funciona? (3 Tarjetas Informativas) */}
        <section id="como-funciona" className="how-it-works-section">
          <div className="section-container">
            <div className="section-header">
              <span className="section-tag">Rápido y Accesible</span>
              <h2 className="section-title">¿Cómo funciona?</h2>
              <p className="section-subtitle">
                Sacá tu turno médico en tres pasos simples desde cualquier dispositivo y sin esperas telefónicas.
              </p>
            </div>

            <div className="steps-container">
              {clinicaConfig.comoFunciona.map((item, idx) => (
                <div key={idx} className="step-card">
                  <div className="step-badge">{item.paso}</div>
                  <h3 className="step-title">{item.titulo}</h3>
                  <p className="step-desc">{item.descripcion}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Grilla de Especialidades (Informativo, no seleccionable, cargado desde MySQL) */}
        <section id="especialidades" className="especialidades-section">
          <div className="section-container">
            <div className="section-header">
              <span className="section-tag">Cuerpo Profesional</span>
              <h2 className="section-title">Nuestras Especialidades</h2>
              <p className="section-subtitle">
                Atención ambulatoria integral con profesionales capacitados y equipamiento médico especializado.
              </p>
            </div>

            {loadingEspecialidades ? (
              <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--neutral-500)' }}>
                Cargando especialidades médicas...
              </div>
            ) : errorEspecialidades ? (
              <p className="catalog-error" role="alert">{errorEspecialidades}</p>
            ) : especialidades.length === 0 ? (
              <p className="catalog-empty">No hay especialidades registradas.</p>
            ) : (
              <div className="especialidades-grid">
                {especialidades.map((esp) => (
                  <div key={esp.id} className="especialidad-card">
                    <h3 className="especialidad-name">{esp.nombre}</h3>
                    {esp.descripcion && <p className="especialidad-desc">{esp.descripcion}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 5. Tira de Obras Sociales y Coberturas (Badges cargados desde MySQL) */}
        <section id="coberturas" className="coberturas-section">
          <div className="section-container">
            <div className="section-header">
              <span className="section-tag">Convenios Asistenciales</span>
              <h2 className="section-title">Obras Sociales y Prepagas Aceptadas</h2>
              <p className="section-subtitle">
                Consultá las coberturas que están registradas para la clínica.
              </p>
            </div>

            {loadingCoberturas ? (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--neutral-500)' }}>
                Cargando convenios de cobertura...
              </div>
            ) : errorCoberturas ? (
              <p className="catalog-error" role="alert">{errorCoberturas}</p>
            ) : coberturas.length === 0 ? (
              <p className="catalog-empty">No hay coberturas registradas.</p>
            ) : (
              <div className="badges-container">
                {coberturas.map((cob) => {
                  const isPart = cob.nombre.toLowerCase().includes('particular');
                  return (
                    <div
                      key={cob.id}
                      className={`cobertura-badge ${isPart ? 'badge-particular' : ''}`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{cob.nombre}</span>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        </section>
      </main>

      {/* 6. Footer Institucional (Parametrizable desde clinicaConfig.js) */}
      <footer id="contacto" className="institutional-footer">
        <div className="footer-grid">
          <div className="footer-col-brand">
            <div className="footer-brand-title">{clinicaConfig.nombre}</div>
            <p className="footer-slogan">{clinicaConfig.slogan}</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--neutral-400)' }}>
              {clinicaConfig.subtitulo}
            </p>
          </div>

          {(clinicaConfig.contacto.telefonoPrincipal ||
            clinicaConfig.contacto.horarios.semana ||
            clinicaConfig.contacto.horarios.sabado) && (
            <div>
              <h4 className="footer-heading">Atención y Urgencias</h4>
              <ul className="footer-info-list">
                {clinicaConfig.contacto.telefonoPrincipal && (
                  <li className="footer-info-item">
                    <span><strong>Central:</strong> {clinicaConfig.contacto.telefonoPrincipal}</span>
                  </li>
                )}
                {clinicaConfig.contacto.horarios.semana && (
                  <li className="footer-info-item">{clinicaConfig.contacto.horarios.semana}</li>
                )}
                {clinicaConfig.contacto.horarios.sabado && (
                  <li className="footer-info-item">{clinicaConfig.contacto.horarios.sabado}</li>
                )}
              </ul>
            </div>
          )}

          {(clinicaConfig.contacto.direccion ||
            clinicaConfig.contacto.ciudad ||
            clinicaConfig.contacto.googleMapsUrl) && (
            <div>
              <h4 className="footer-heading">Ubicación</h4>
              <ul className="footer-info-list">
                <li className="footer-info-item">
                  <div>
                    {clinicaConfig.contacto.direccion && <div>{clinicaConfig.contacto.direccion}</div>}
                    {clinicaConfig.contacto.ciudad && (
                      <div style={{ color: 'var(--neutral-400)', fontSize: '0.8rem' }}>
                        {clinicaConfig.contacto.ciudad}
                      </div>
                    )}
                    {clinicaConfig.contacto.googleMapsUrl && (
                      <a
                        href={clinicaConfig.contacto.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-maps-link"
                      >
                        Ver en Google Maps →
                      </a>
                    )}
                  </div>
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} {clinicaConfig.nombre}. Sistema de Gestión de Turnos.
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODAL: REGISTRARSE
          ==================================================================== */}
      {isRegisterModalOpen && (
        <div className="modal-overlay" onClick={() => setIsRegisterModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Registro de Paciente</h3>
              <button className="modal-close-btn" type="button" onClick={() => setIsRegisterModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleRegisterSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="register-nombre">Nombre</label>
                  <input
                    id="register-nombre"
                    type="text"
                    className="form-input"
                    autoComplete="given-name"
                    value={registration.nombre}
                    onChange={(event) => setRegistration({ ...registration, nombre: event.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="register-apellido">Apellido</label>
                  <input
                    id="register-apellido"
                    type="text"
                    className="form-input"
                    autoComplete="family-name"
                    value={registration.apellido}
                    onChange={(event) => setRegistration({ ...registration, apellido: event.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="register-dni">DNI</label>
                  <input
                    id="register-dni"
                    type="text"
                    className="form-input"
                    autoComplete="off"
                    value={registration.dni}
                    onChange={(event) => setRegistration({ ...registration, dni: event.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="register-email">Correo Electrónico</label>
                  <input
                    id="register-email"
                    type="email"
                    className="form-input"
                    autoComplete="email"
                    value={registration.email}
                    onChange={(event) => setRegistration({ ...registration, email: event.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="register-password">Contraseña</label>
                  <input
                    id="register-password"
                    type="password"
                    className="form-input"
                    autoComplete="new-password"
                    minLength="8"
                    value={registration.password}
                    onChange={(event) => setRegistration({ ...registration, password: event.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="register-telefono">Teléfono (opcional)</label>
                  <input
                    id="register-telefono"
                    type="tel"
                    className="form-input"
                    autoComplete="tel"
                    value={registration.telefono}
                    onChange={(event) => setRegistration({ ...registration, telefono: event.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="register-cobertura">Cobertura (opcional)</label>
                  <select
                    id="register-cobertura"
                    className="form-select"
                    value={registration.coberturaId}
                    onChange={(event) => setRegistration({
                      ...registration,
                      coberturaId: event.target.value,
                      nroAfiliado: event.target.value ? registration.nroAfiliado : '',
                    })}
                  >
                    <option value="">Particular / Sin cobertura</option>
                    {coberturas.map((cobertura) => (
                      <option key={cobertura.id} value={cobertura.id}>{cobertura.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
              {registration.coberturaId && (
                <div className="modal-body">
                  <div className="form-group">
                    <label className="form-label" htmlFor="register-afiliado">Número de afiliado (opcional)</label>
                    <input
                      id="register-afiliado"
                      type="text"
                      className="form-input"
                      value={registration.nroAfiliado}
                      onChange={(event) => setRegistration({ ...registration, nroAfiliado: event.target.value })}
                    />
                  </div>
                </div>
              )}
              {registerError && <p className="register-feedback" role="alert">{registerError}</p>}
              <div className="modal-footer">
                <Button variant="ghost" type="button" onClick={() => setIsRegisterModalOpen(false)}>Cancelar</Button>
                <Button variant="primary" type="submit" disabled={isRegistering}>
                  {isRegistering ? 'Creando cuenta…' : 'Crear Cuenta'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
