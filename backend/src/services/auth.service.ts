 
import { Prisma, Rol } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/db';
import { ApiError } from '../errors/api-error';
import type { LoginInput, RegisterPatientInput } from '../validation/auth.validation';

const BCRYPT_SALT_ROUNDS = 12;

export interface AuthenticatedUser {
  id: number;
  email: string;
  rol: Rol;
  nombre: string | null;
  apellido: string | null;
}

export async function registerPatient(
  input: RegisterPatientInput,
): Promise<AuthenticatedUser> {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  try {
    return await prisma.$transaction(async (transaction) => {
      const user = await transaction.usuario.create({
        data: {
          email: input.email,
          password: passwordHash,
          rol: Rol.PACIENTE,
        },
        select: {
          id: true,
          email: true,
          rol: true,
        },
      });

      const patient = await transaction.paciente.create({
        data: {
          usuarioId: user.id,
          nombre: input.nombre,
          apellido: input.apellido,
          dni: input.dni,
          telefono: input.telefono ?? null,
          coberturaId: input.coberturaId ?? null,
          nroAfiliado: input.nroAfiliado ?? null,
        },
        select: {
          nombre: true,
          apellido: true,
        },
      });

      return {
        id: user.id,
        email: user.email,
        rol: user.rol,
        nombre: patient.nombre,
        apellido: patient.apellido,
      };
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ApiError(
          409,
          'REGISTRATION_CONFLICT',
          'No se pudo completar el registro con los datos ingresados.',
        );
      }

      if (error.code === 'P2003') {
        throw new ApiError(
          422,
          'INVALID_COVERAGE',
          'La cobertura indicada no es válida.',
        );
      }
    }

    throw error;
  }
}

export async function authenticateUser(input: LoginInput): Promise<AuthenticatedUser> {
  const user = await prisma.usuario.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      email: true,
      password: true,
      rol: true,
      activo: true,
      paciente: { select: { nombre: true, apellido: true } },
      medico: { select: { nombre: true, apellido: true } },
    },
  });

  const passwordMatches = user
    ? await bcrypt.compare(input.password, user.password)
    : false;
  if (!user || !user.activo || !passwordMatches) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'El email o la contraseña no son válidos.');
  }

  const profile = user.paciente ?? user.medico;
  return {
    id: user.id,
    email: user.email,
    rol: user.rol,
    nombre: profile?.nombre ?? null,
    apellido: profile?.apellido ?? null,
  };
}

export async function getActiveUser(userId: number): Promise<AuthenticatedUser> {
  const user = await prisma.usuario.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      rol: true,
      activo: true,
      paciente: { select: { nombre: true, apellido: true } },
      medico: { select: { nombre: true, apellido: true } },
    },
  });

  if (!user || !user.activo) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'La sesión no es válida o expiró.');
  }

  const profile = user.paciente ?? user.medico;
  return {
    id: user.id,
    email: user.email,
    rol: user.rol,
    nombre: profile?.nombre ?? null,
    apellido: profile?.apellido ?? null,
  };
}
