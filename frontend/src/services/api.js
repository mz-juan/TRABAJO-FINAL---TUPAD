const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, { token, body, ...options } = {}) {
  const headers = {
    Accept: 'application/json',
    ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('El servidor devolvió una respuesta inválida.', response.status, 'INVALID_RESPONSE');
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || 'No se pudo completar la solicitud.',
      response.status,
      payload?.error?.code || 'REQUEST_FAILED',
      payload?.error?.details,
    );
  }

  if (!payload || !Object.hasOwn(payload, 'data')) {
    throw new ApiError('El servidor devolvió una respuesta inválida.', response.status, 'INVALID_RESPONSE');
  }

  return payload.data;
}

export function login(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials });
}

export function registerPatient(registration) {
  return request('/auth/register', { method: 'POST', body: registration });
}

export function getCurrentUser(token) {
  return request('/auth/me', { token });
}

export async function getEspecialidades() {
  const data = await request('/especialidades');
  if (!Array.isArray(data)) {
    throw new ApiError('La respuesta de especialidades no tiene el formato esperado.', 200, 'INVALID_RESPONSE');
  }
  return data;
}

export async function getCoberturas() {
  const data = await request('/coberturas');
  if (!Array.isArray(data)) {
    throw new ApiError('La respuesta de coberturas no tiene el formato esperado.', 200, 'INVALID_RESPONSE');
  }
  return data;
}

export async function getMyAppointments(token) {
  const data = await request('/turnos/mis-turnos', { token });
  if (!Array.isArray(data)) {
    throw new ApiError('La respuesta de turnos no tiene el formato esperado.', 200, 'INVALID_RESPONSE');
  }
  return data;
}
