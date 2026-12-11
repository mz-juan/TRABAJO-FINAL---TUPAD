import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  login as loginRequest,
  registerPatient as registerPatientRequest,
} from '../services/api';

const AuthContext = createContext(null);
const TOKEN_STORAGE_KEY = 'jwt_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    let active = true;
    let storedToken;
    try {
      storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem('usuario_sesion');
    } catch {
      setSessionError('No se pudo acceder al almacenamiento de sesión del navegador.');
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    if (!storedToken) {
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    setToken(storedToken);
    getCurrentUser(storedToken)
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          try {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
          } catch {
            setSessionError('No se pudo limpiar la sesión vencida del navegador.');
          }
          setToken(null);
        } else {
          setSessionError('No se pudo validar la sesión con el servidor. Verificá que la API esté disponible.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveSession = ({ token: accessToken, user: authenticatedUser }) => {
    if (!accessToken || !authenticatedUser) {
      throw new Error('La API no devolvió una sesión válida.');
    }
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    setToken(accessToken);
    setUser(authenticatedUser);
    setSessionError('');
  };

  const login = async (email, password) => {
    const session = await loginRequest({ email, password });
    saveSession(session);
    return session.user;
  };

  const register = async (registration) => {
    const session = await registerPatientRequest(registration);
    saveSession(session);
    return session.user;
  };

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem('usuario_sesion');
      setSessionError('');
    } catch {
      setSessionError('La sesión se cerró en esta página, pero no se pudo limpiar el almacenamiento del navegador.');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        sessionError,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
}

export default AuthContext;
