import { z } from 'zod';

const optionalText = (maxLength: number) =>
  z.string().trim().min(1).max(maxLength).nullable().optional();

export const registerPatientSchema = z
  .object({
    nombre: z.string().trim().min(1).max(100),
    apellido: z.string().trim().min(1).max(100),
    dni: z.string().trim().min(1).max(20),
    email: z.string().trim().email().max(150).transform((email) => email.toLowerCase()),
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.')
      .refine(
        (password) => Buffer.byteLength(password, 'utf8') <= 72,
        'La contraseña no puede superar 72 bytes.',
      ),
    telefono: optionalText(30),
    coberturaId: z.number().int().positive().nullable().optional(),
    nroAfiliado: optionalText(50),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(150).transform((email) => email.toLowerCase()),
    password: z
      .string()
      .min(1)
      .refine(
        (password) => Buffer.byteLength(password, 'utf8') <= 72,
        'La contraseña no puede superar 72 bytes.',
      ),
  })
  .strict();

export type RegisterPatientInput = z.infer<typeof registerPatientSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
