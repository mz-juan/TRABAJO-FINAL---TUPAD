import React, { useEffect, useState } from 'react';
import './MisTurnos.css';
import { getMyAppointments } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar/Navbar';
import Button from '../../components/common/Button';

function formatDate(value) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function formatTime(minutes) {
  const hours = Math.floor(minutes / 60).toString().padStart(2, '0');
  const remainder = (minutes % 60).toString().padStart(2, '0');
  return `${hours}:${remainder} hs`;
}

export default function MisTurnos({ onNavigate }) {
  const { user, token, isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('activos');
  const [turnos, setTurnos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!token) {
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    getMyAppointments(token)
      .then((appointments) => {
        if (active) setTurnos(appointments);
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) {
          logout();
        }
        setError(requestError.message || 'No se pudieron cargar tus turnos.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout]);

  if (!isAuthenticated || !user) {
    return (
      <div className="mis-turnos-page">
        <Navbar onNavigate={onNavigate} />
        <div className="mis-turnos-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="turnos-empty-state" style={{ maxWidth: '480px', width: '100%' }}>
            <h2 className="empty-title">Acceso restringido</h2>
            <p className="empty-desc">Iniciá sesión para consultar los turnos asociados a tu cuenta.</p>
            <Button variant="primary" onClick={() => onNavigate('login', 'mis-turnos')}>
              Iniciar sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const filteredTurnos = turnos.filter((turno) => {
    if (activeTab === 'activos') return turno.estado === 'CONFIRMADO';
    if (activeTab === 'historial') return turno.estado !== 'CONFIRMADO';
    return true;
  });
  const nombrePaciente = [user.nombre, user.apellido].filter(Boolean).join(' ') || user.email;

  return (
    <div className="mis-turnos-page">
      <Navbar
        onNavigate={onNavigate}
        onOpenActionModal={(target) => onNavigate(target)}
      />

      <main className="mis-turnos-container">
        <div className="mis-turnos-header">
          <div className="mis-turnos-title-group">
            <h1>Mis Turnos Médicos</h1>
            <p>Consultá los turnos asociados a tu cuenta.</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div className="patient-info-pill">
              <span>{nombrePaciente}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNavigate('home')}>
              ← Volver al Inicio
            </Button>
          </div>
        </div>

        <div className="turnos-tabs">
          {[
            ['activos', 'Turnos Activos'],
            ['historial', 'Historial'],
            ['todos', 'Todos'],
          ].map(([tab, label]) => (
            <button
              key={tab}
              className={`turnos-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {label} ({turnos.filter((turno) => (
                tab === 'activos'
                  ? turno.estado === 'CONFIRMADO'
                  : tab === 'historial'
                    ? turno.estado !== 'CONFIRMADO'
                    : true
              )).length})
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="turnos-status">Cargando turnos desde la base de datos…</p>
        ) : error ? (
          <p className="turnos-status turnos-error" role="alert">{error}</p>
        ) : filteredTurnos.length === 0 ? (
          <div className="turnos-empty-state">
            <h3 className="empty-title">No hay turnos para mostrar</h3>
            <p className="empty-desc">
              {activeTab === 'activos'
                ? 'Tu cuenta no tiene turnos confirmados.'
                : 'No se encontraron turnos en este filtro.'}
            </p>
          </div>
        ) : (
          <div className="turnos-list">
            {filteredTurnos.map((turno) => (
              <div key={turno.id} className={`turno-card ${turno.estado.toLowerCase()}`}>
                <div className="turno-main-info">
                  <div className="turno-top-row">
                    <span className="turno-especialidad">{turno.medico.especialidad.nombre}</span>
                    <span className={`badge-estado ${turno.estado.toLowerCase()}`}>{turno.estado}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--neutral-400)' }}>#{turno.id}</span>
                  </div>
                  <div className="turno-details-grid">
                    <div className="turno-detail-item">
                      <span>
                        <strong>Profesional:</strong> {turno.medico.nombre} {turno.medico.apellido} ({turno.medico.matricula})
                      </span>
                    </div>
                    <div className="turno-detail-item">
                      <span>
                        <strong>Fecha y hora:</strong> {formatDate(turno.fecha)}, {formatTime(turno.horaInicioMinutos)}
                      </span>
                    </div>
                    <div className="turno-detail-item">
                      <span>
                        <strong>Consultorio:</strong> {turno.consultorio.nombre} ({turno.consultorio.codigo})
                      </span>
                    </div>
                    <div className="turno-detail-item">
                      <span>
                        <strong>Cobertura:</strong> {turno.cobertura?.nombre || 'Particular / Sin cobertura'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
