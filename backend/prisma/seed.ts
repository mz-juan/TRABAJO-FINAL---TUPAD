import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const especialidades = [
  'Clínica Médica',
  'Cardiología',
  'Dermatología',
  'Ginecología',
  'Pediatría',
];

async function main(): Promise<void> {
  for (const nombre of especialidades) {
    await prisma.especialidad.upsert({
      where: { nombre },
      update: {},
      create: { nombre },
    });
  }
}

main()
  .catch((error: unknown) => {
    const code =
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      typeof error.code === 'string'
        ? error.code
        : error instanceof Error
          ? error.name
          : 'UnknownError';
    console.error(`Database seed failed (${code}).`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
