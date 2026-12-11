import express from 'express';
import { env } from './config/env';
import { prisma } from './config/db';
import { errorMiddleware, notFoundMiddleware } from './middlewares/error.middleware';
import apiRoutes from './routes';

const app = express();
app.use(express.json({ limit: '1mb' }));

function getErrorCode(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code;
  }

  return error instanceof Error ? error.name : 'UnknownError';
}

app.get('/api/health', async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error: unknown) {
    console.error(`Database health check failed (${getErrorCode(error)}).`);
    response.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.use('/api/v1', apiRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

async function start(): Promise<void> {
  await prisma.$connect();

  const server = app.listen(env.port, () => {
    console.info(`Backend listening on port ${env.port}.`);
  });

  const shutdown = (): void => {
    server.close(() => {
      void prisma.$disconnect();
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch(async (error: unknown) => {
  console.error(`Backend startup failed (${getErrorCode(error)}).`);
  await prisma.$disconnect();
  process.exitCode = 1;
});
