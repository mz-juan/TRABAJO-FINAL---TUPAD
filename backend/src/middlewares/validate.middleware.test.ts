import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { Server } from 'node:http';
import { test } from 'node:test';
import express from 'express';
import { z } from 'zod';
import { errorMiddleware, notFoundMiddleware } from './error.middleware';
import { validateRequest } from './validate.middleware';

async function createTestServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.post(
    '/test',
    validateRequest({
      body: z.object({ email: z.string().email() }).strict(),
    }),
    (_request, response) => {
      response.status(201).json({ data: response.locals.validatedRequest?.body });
    },
  );
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Test server did not bind to a TCP address.');
  }

  return {
    server,
    url: `http://127.0.0.1:${address.port}`,
  };
}

async function closeServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

test('accepts valid request data and returns the data envelope', async () => {
  const { server, url } = await createTestServer();
  try {
    const response = await fetch(`${url}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'paciente@example.com' }),
    });

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), {
      data: { email: 'paciente@example.com' },
    });
  } finally {
    await closeServer(server);
  }
});

test('returns field details for invalid request data', async () => {
  const { server, url } = await createTestServer();
  try {
    const response = await fetch(`${url}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', unexpected: true }),
    });
    const payload = await response.json();

    assert.equal(response.status, 422);
    assert.equal(payload.error.code, 'VALIDATION_ERROR');
    assert.equal(payload.error.details[0].field, 'body.email');
    assert.ok(payload.error.details.some((detail: { field: string }) => detail.field === 'body'));
  } finally {
    await closeServer(server);
  }
});

test('normalizes malformed JSON and unknown routes', async () => {
  const { server, url } = await createTestServer();
  try {
    const malformed = await fetch(`${url}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email":',
    });
    const unknown = await fetch(`${url}/missing`);

    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).error.code, 'INVALID_JSON');
    assert.equal(unknown.status, 404);
    assert.equal((await unknown.json()).error.code, 'NOT_FOUND');
  } finally {
    await closeServer(server);
  }
});

test('rejects request bodies above the JSON size limit', async () => {
  const { server, url } = await createTestServer();
  try {
    const response = await fetch(`${url}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: 'x'.repeat(1_100_000) }),
    });

    assert.equal(response.status, 413);
    assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
  } finally {
    await closeServer(server);
  }
});
