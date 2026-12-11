import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loginSchema, registerPatientSchema } from './auth.validation';

const validRegistration = {
  nombre: ' Ana ',
  apellido: ' Pérez ',
  dni: '30123456',
  email: ' ANA@example.com ',
  password: 'secure-password-123',
};

test('normalizes and validates a patient registration', () => {
  const result = registerPatientSchema.safeParse(validRegistration);

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.nombre, 'Ana');
    assert.equal(result.data.apellido, 'Pérez');
    assert.equal(result.data.email, 'ana@example.com');
    assert.equal(result.data.coberturaId, undefined);
  }
});

test('does not allow public callers to set roles or send unknown fields', () => {
  const result = registerPatientSchema.safeParse({
    ...validRegistration,
    rol: 'ADMIN',
  });

  assert.equal(result.success, false);
});

test('accepts a null coverage and rejects passwords beyond bcrypt byte limit', () => {
  const withNoCoverage = registerPatientSchema.safeParse({
    ...validRegistration,
    coberturaId: null,
  });
  const longUtf8Password = registerPatientSchema.safeParse({
    ...validRegistration,
    password: 'á'.repeat(37),
  });

  assert.equal(withNoCoverage.success, true);
  assert.equal(longUtf8Password.success, false);
});

test('normalizes login email and rejects unknown fields', () => {
  const result = loginSchema.safeParse({
    email: ' ANA@example.com ',
    password: 'secure-password-123',
  });
  const withRole = loginSchema.safeParse({
    email: 'ana@example.com',
    password: 'secure-password-123',
    rol: 'ADMIN',
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.email, 'ana@example.com');
  }
  assert.equal(withRole.success, false);
});
