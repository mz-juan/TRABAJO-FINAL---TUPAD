 
import { prisma } from '../config/db';
import { ApiError } from '../errors/api-error';

export async function listPatientAppointments(userId: number) {
  const patient = await prisma.paciente.findUnique({
    where: { usuarioId: userId },
    select: { id: true },
  });

  if (!patient) {
    throw new ApiError(403, 'FORBIDDEN', 'Esta cuenta no tiene un perfil de paciente.');
  }

  return prisma.turno.findMany({
    where: { pacienteId: patient.id },
    orderBy: [{ fecha: 'desc' }, { horaInicioMinutos: 'desc' }],
    select: {
      id: true,
      fecha: true,
      horaInicioMinutos: true,
      horaFinMinutos: true,
      estado: true,
      medico: {
        select: {
          nombre: true,
          apellido: true,
          matricula: true,
          especialidad: { select: { nombre: true } },
        },
      },
      consultorio: { select: { nombre: true, codigo: true } },
      cobertura: { select: { nombre: true } },
    },
  });
}
