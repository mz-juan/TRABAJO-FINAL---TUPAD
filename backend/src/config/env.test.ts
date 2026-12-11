import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseEnvironment } from './env';

const validEnvironment: NodeJS.ProcessEnv = {
  DATABASE_URL: 'mysql://localhost:3306/clinic',
  SECRET_KEY: 'a'.repeat(32),
};

test('uses defaults for optional runtime configuration', () => {
  const configuration = parseEnvironment(validEnvironment);

  assert.equal(configuration.port, 3000);
  assert.equal(configuration.jwtExpiresIn, '30m');
  assert.equal(configuration.nodeEnv, 'development');
});

test('rejects invalid configuration without including secret values', () => {
  const secret = 'short-sensitive-value';

  assert.throws(
    () =>
      parseEnvironment({
        ...validEnvironment,
        DATABASE_URL: 'not-a-database-url',
        SECRET_KEY: secret,
        PORT: '70000',
      }),
    (error: unknown) => {
      assert.ok(error instanceof Error);
      assert.match(error.message, /DATABASE_URL/);
      assert.match(error.message, /SECRET_KEY/);
      assert.match(error.message, /PORT/);
      assert.ok(!error.message.includes(secret));
      return true;
    },
  );
});

test('rejects unsupported JWT expiration formats', () => {
  assert.throws(
    () => parseEnvironment({ ...validEnvironment, JWT_EXPIRES_IN: 'forever' }),
    /JWT_EXPIRES_IN/,
  );
});

test('normalizes human-readable JWT expiration formats', () => {
  const configuration = parseEnvironment({
    ...validEnvironment,
    JWT_EXPIRES_IN: '30 minutes',
  });

  assert.equal(configuration.jwtExpiresIn, '30m');
});
