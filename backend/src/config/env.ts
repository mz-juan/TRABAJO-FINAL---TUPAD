 
import 'dotenv/config';
import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .string()
    .url()
    .refine(
      (value) => value.startsWith('mysql://') || value.startsWith('mysqls://'),
      'Debe ser una URL de MySQL.',
    ),
  SECRET_KEY: z.string().min(32, 'Debe tener al menos 32 caracteres.'),
  JWT_EXPIRES_IN: z.string().min(1).default('30m'),
  CLIENT_URL: z.string().url().optional(),
});

export function parseEnvironment(environment: NodeJS.ProcessEnv) {
  const result = environmentSchema.safeParse(environment);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Configuración de entorno inválida: ${issues}`);
  }

  return {
    nodeEnv: result.data.NODE_ENV,
    port: result.data.PORT,
    databaseUrl: result.data.DATABASE_URL,
    secretKey: result.data.SECRET_KEY,
    jwtExpiresIn: result.data.JWT_EXPIRES_IN,
    clientUrl: result.data.CLIENT_URL,
  };
}

export const env = parseEnvironment(process.env);
