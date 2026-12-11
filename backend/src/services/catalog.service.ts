import { prisma } from '../config/db';

export async function listEspecialidades() {
  return prisma.especialidad.findMany({
    orderBy: { nombre: 'asc' },
    select: {
      id: true,
      nombre: true,
      descripcion: true,
    },
  });
}

export async function listCoberturas() {
  return prisma.cobertura.findMany({
    orderBy: { nombre: 'asc' },
    select: {
      id: true,
      nombre: true,
    },
  });
}
